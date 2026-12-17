import app from "./app.js";
import { esbUrl } from "./models/esbModel.js";

app.listen(4000, () => console.log(`Sweetloop server on :4000 (ESB ${esbUrl()})`));
