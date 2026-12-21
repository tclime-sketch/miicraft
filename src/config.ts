// Configuration file used client-side.

// Settings relating to local rendering.
const useRendererServer = true; // Allow use of the renderer server (legacy rendering)
const fflResourcePath = "FFLResHigh.dat"; // Configure the path for where the resource file is located.

// Instance of FFL-Testing/Mii Studio API compatible renderer.
// const baseURL = "http://localhost:5000/miis/image"; // <-- Uncomment this when using local FFL-testing for development
const baseURL = "https://mii-unsecure.ariankordi.net/miis/image";
// ^^ image.png, image.glb
const newApiParams = true;
// false if using FFL-Testing-with-hats
// true if using new FFL-Testing version with headwear

// Origin used for NNID, PNID, and random NNID fetch.
// Details: https://github.com/ariankordi/nwf-mii-cemu-toy/blob/ffl-renderer-proto-integrate/README.md
const nnidFetchOrigin = "https://mii-unsecure.ariankordi.net";

export const Config = {
  renderer: {
    baseURL,
    useRendererServer,
    fflResourcePath,
    renderFFLMakeIcon: `${baseURL}.png?shaderType=miitomo&type=fflmakeicon&width=360&verifyCharInfo=0`,
    renderHeadshotURL: `${baseURL}.png?shaderType=wiiu&type=face&width=260&verifyCharInfo=0`,
    renderHeadshotURLNoParams: `${baseURL}.png`,
    renderFullBodyURL: `${baseURL}.png?shaderType=wiiu&type=all_body_sugar&width=420&verifyCharInfo=0&scale=1`,
    renderFullBodyAltURL: `${baseURL}.png?shaderType=wiiu&type=all_body_sugar&width=960&verifyCharInfo=0&scale=1`,
    render3DHeadURL: `${baseURL}.glb?shaderType=wiiu&type=face&width=260&verifyCharInfo=0`,
    renderFaceURL: `${baseURL}.png?scale=1&drawStageMode=mask_only&verifyCharInfo=0`,

    // Parameters determined by the specific version of the server used
    hatTypeParam: newApiParams ? "headwearIndex" : "hatType",
    hatTypeAdd: newApiParams ? 0 : 0,
    hatColorParam: newApiParams ? "headwearColor" : "hatColor",
    hatColorAdd: newApiParams ? -1 : 0,

    // Enable/disable use of 3D mode in editor only
    allow3DMode: true,
  },
  apis: {
    // For fetching data from various sources.
    nnidRandomURL: `${nnidFetchOrigin}/mii_data_random`,
    // Caller has to encodeURIComponent before passing:
    nnidFetchURL: (nnid: string) => `${nnidFetchOrigin}/mii_data/${nnid}`,
    pnidFetchURL: (pnid: string) =>
      `${nnidFetchOrigin}/mii_data/${pnid}?api_id=1`,
    // Configure Sentry here.
    useSentry: false,
    sentryURL: "ENTER_SENTRY_URL_HERE",
  },
  mii: {
    scalingMode: "scaleApply",
    // ^^ scaleLimit, scaleLimitClampY, scaleApply
  },
  version: {
    string: "v0.9.3.1",
  },
};
