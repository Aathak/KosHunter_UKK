import express from "express";
import {
  getAllKos,
  createKos,
  updateKos,
  deleteKos} from "../controllers/koscontroller";
import { verifyAddUser, verifyEditUser } from "../middlewares/verifyUser";
import { verifyRole, verifyToken } from "../middlewares/authorization";
// import uploadFile from "../middlewares/userUpload";
// import { verifyAuthentication } from "../middlewares/userValidation";
// import { verifyToken, verifyRole } from "../middlewares/authorization";

const app = express();
app.use(express.json());

app.get("/",  getAllKos); //slash doang biar ga dobel (yg ditulis yg di index doang)
app.post(`/`, verifyToken, verifyRole(["Owner"]), createKos);
app.put(`/:id`, updateKos);
app.delete("/:id", deleteKos);
// app.put(`/pict/:id`, [uploadFile.single("profile_picture")], changePicture);
// app.post(`/login`, [verifyAuthentication], aunthentication);

export default app;
