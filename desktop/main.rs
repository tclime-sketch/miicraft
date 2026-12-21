use gtk::{gio, prelude::*};
use std::{borrow::Cow, error::Error, fs, path::Path};
use wry::{http::Response, WebContext, WebViewBuilder, WebViewBuilderExtUnix};

const HOME: &str = "miicraft://localhost/";

fn asset(root: &Path, path: &str) -> Response<Cow<'static, [u8]>> {
    let path = percent_encoding::percent_decode_str(path.trim_start_matches('/')).decode_utf8();
    let file = path.ok().and_then(|path| {
        let name = if path.is_empty() { "index.html" } else { &path };
        root.join(name).canonicalize().ok()
    });
    if let Some(file) = file.filter(|p| p.starts_with(root) && p.is_file()) {
        if let Ok(bytes) = fs::read(&file) {
            let mime = mime_guess::from_path(file).first_or_octet_stream();
            return Response::builder()
                .header("Content-Type", mime.as_ref())
                .body(Cow::Owned(bytes))
                .unwrap();
        }
    }
    Response::builder()
        .status(404)
        .body(Cow::Borrowed(&[][..]))
        .unwrap()
}

fn main() -> Result<(), Box<dyn Error>> {
    if std::env::args().nth(1).as_deref() == Some("--version") {
        println!("MiiCraft {}", env!("CARGO_PKG_VERSION"));
        return Ok(());
    }
    let installed = std::env::current_exe()?.with_file_name("../share/miicraft");
    let root = if installed.is_dir() {
        installed.canonicalize()?
    } else {
        Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("public")
            .canonicalize()?
    };
    let profile = dirs::data_dir()
        .ok_or("Cannot locate user data directory")?
        .join("miicraft");
    fs::create_dir_all(&profile)?;
    gtk::glib::set_prgname(Some("miicraft"));
    gtk::glib::set_application_name("MiiCraft");
    gtk::init()?;
    let window = gtk::Window::builder()
        .title("MiiCraft")
        .default_width(1100)
        .default_height(740)
        .build();
    window.set_icon_from_file(root.join("miicraft.svg"))?;
    gtk::Window::set_default_icon_from_file(root.join("miicraft.svg"))?;
    let parent = window.clone();
    let mut context = WebContext::new(Some(profile));
    let _view = WebViewBuilder::new_with_web_context(&mut context)
        .with_custom_protocol("miicraft".into(), move |_, req| {
            asset(&root, req.uri().path())
        })
        .with_navigation_handler(|url| {
            url.starts_with(HOME) || url.starts_with("blob:") || url.starts_with("data:")
        })
        .with_new_window_req_handler(|url, _| {
            if url.starts_with("https://") || url.starts_with("mailto:") {
                let _ = gio::AppInfo::launch_default_for_uri(&url, None::<&gio::AppLaunchContext>);
            }
            wry::NewWindowResponse::Deny
        })
        .with_download_started_handler(move |_, path| {
            let chooser = gtk::FileChooserNative::new(
                Some("Export from MiiCraft"),
                Some(&parent),
                gtk::FileChooserAction::Save,
                Some("Save"),
                Some("Cancel"),
            );
            if let Some(name) = path.file_name() {
                chooser.set_current_name(&name.to_string_lossy());
            }
            chooser.set_do_overwrite_confirmation(true);
            if chooser.run() == gtk::ResponseType::Accept {
                if let Some(file) = chooser.filename() {
                    *path = file;
                    return true;
                }
            }
            false
        })
        .with_url(HOME)
        .build_gtk(&window)?;
    window.connect_delete_event(|_, _| {
        gtk::main_quit();
        gtk::glib::Propagation::Proceed
    });
    window.show_all();
    gtk::main();
    Ok(())
}
