import { Router } from "express";
import { generateReportController, getAllReportsController, updateReportsSettingController } from "../controllers/report.controller";

const reportRoutes = Router();

reportRoutes.get("/all", getAllReportsController);
reportRoutes.post("/generate", generateReportController);
reportRoutes.post("/update-setting", updateReportsSettingController);

export default reportRoutes;
