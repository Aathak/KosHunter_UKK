import { NextFunction, Request, Response } from "express";
import Joi from "joi";

const addDataSchema = Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().required(),
    email: Joi.string().email().required(),
    password:Joi.string().required(),
    role: Joi.string().valid("Owner","Society").required()
});

const editDataSchema = Joi.object({
    name: Joi.string().optional(),
    phone: Joi.string().optional(),
    email: Joi.string().email().optional(),
    password:Joi.string().optional(),
    role: Joi.string().valid("Owner","Society").optional()
});

//janlup auth

export const verifyAddUser = (
    request: Request,
    response: Response,
    next: NextFunction
) => {
    const { error } = addDataSchema.validate(request.body, {abortEarly: false });

    if (error) {
        return response.status(200).json({
            status: false,
            message: error.details.map((it) => it.message).join(), //join ny berupa function, jgn lupa bukatutup
        })
    }
    return next();
}

export const verifyEditUser = (
    request: Request,
    response: Response,
    next: NextFunction
) => {
    const { error } = editDataSchema.validate(request.body, {abortEarly: false });

    if (error) {
        return response.status(200).json({
            status: false,
            message: error.details.map((it) => it.message).join(), //join ny berupa function, jgn lupa bukatutup
        })
    }
    return next();
}
