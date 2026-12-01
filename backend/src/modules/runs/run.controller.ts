import { Request, Response } from "express";
import { RunService } from "./run.service";
import {
  generateRunSchema,
  listRunsSchema,
  runDateParamSchema,
  updateRunStatusSchema,
} from "./run.schema";
import { trainNumberParamSchema } from "../trains/train.schema";

export class RunController {
  constructor(private readonly service: RunService) {}

  generate = async (req: Request, res: Response) => {
    const { number } = trainNumberParamSchema.parse(req.params);
    const dto = generateRunSchema.parse(req.body ?? {});
    res.json({ date: await this.service.generateRuns(number, dto) });
  };

  updateStatus = async (req: Request, res: Response) => {
    const { number } = trainNumberParamSchema.parse(req.params);
    const { date } = runDateParamSchema.parse(req.params);
    const { status } = updateRunStatusSchema.parse(req.body);

    res.json({ date: await this.service.updateStatus(number, date, status) });
  };

  list = async (req: Request, res: Response) => {
    const { number } = trainNumberParamSchema.parse(req.params);
    const { from, to } = listRunsSchema.parse(req.query);

    res.json({
      data: await this.service.listRuns(number, from, to),
    });
  };

  getOne = async (req: Request, res: Response) => {
    const { number } = trainNumberParamSchema.parse(req.params);
    const { date } = runDateParamSchema.parse(req.params);

    res.json({ data: await this.service.getRun(number, date) });
  };
}
