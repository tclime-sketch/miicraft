import { editCharacter } from "../tools";
import { Config } from "../../../../config";
import Loader from "../../../components/Loader";

export const newFromRandonNNID = async () => {
  Loader.show();
  let random = await fetch(Config.apis.nnidRandomURL).then((j) =>
    j.json()
  );
  Loader.hide();

  await editCharacter(random.data, undefined, random.data);
};
