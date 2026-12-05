import { Request, Response } from "express";
import { FareService } from "./fare.service";
import { quoteSchema, setFareSchema } from "./fare.schema";
import { classCodeParamSchema } from "../classes/class.schema";

export class FareController {
  constructor(private readonly service: FareService) {}

  list = async (_req: Request, res: Response) => {
    res.json({ data: await this.service.listFares() });
  };

  quote = async (req: Request, res: Response) => {
    const q = quoteSchema.parse(req.query);
    res.json({
      data: await this.service.quote(q.train, q.from, q.to, q.class),
    });
  };

  getOne = async (req: Request, res: Response) => {
    const { code } = classCodeParamSchema.parse(req.params);
    res.json({ data: await this.service.getFare(code) });
  };

  set = async (req: Request, res: Response) => {
    const { code } = classCodeParamSchema.parse(req.params);
    const dto = setFareSchema.parse(req.body);

    res.json({ data: await this.service.setMultiplier(code, dto) });
  };
}
