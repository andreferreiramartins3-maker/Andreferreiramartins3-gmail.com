import { Router, type IRouter } from "express";
import healthRouter from "./health";
import clientesRouter from "./clientes";
import projetosRouter from "./projetos";
import sobrasRouter from "./sobras";

const router: IRouter = Router();

router.use(healthRouter);
router.use(clientesRouter);
router.use(projetosRouter);
router.use(sobrasRouter);

export default router;
