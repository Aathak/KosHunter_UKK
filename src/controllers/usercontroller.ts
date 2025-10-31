import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client"; //dipake untuk mendapatkan model atau data dalam database (mengakses skema yang sudah dibuat)
import { v4 as uuidv4 } from "uuid";
import { json } from "body-parser";
import { BASE_URL, SECRET } from "../global";
import md5 from "md5";
import { sign } from "jsonwebtoken";
import fs from "fs";

const prisma = new PrismaClient({ errorFormat: "pretty"})

export const getAllUsers = async (request: Request, response: Response) => {
    try {
        const { search } = request.query;

        const allUsers = await prisma.user.findMany({
            where: { name: { contains: search?.toString() || ""} },
        })

        return response.json({
            status: true,
            data: allUsers,
            message: `Selamat, user ditemukan!!`
        }).status(200)
    }

    catch (error){
        return response.json({
            status: false,
            message: `ada error nih. ${error}`,
        }).status(400)

    }
}

export const createUser = async (request: Request, response: Response) => {
    try {
        const { name, phone, email, password, role } = request.body

        const newUser = await prisma.user.create({
            data: {name, email, password: md5(password), phone, role }
        })

        return response.json({
            status: true,
            data: newUser,
            message: `User berhasil ditambahkan!!`
        }).status(200)
    } catch (error) {
        return response.json({
            status: false,
            messgae: `Ada error nih. ${error}`
        }).status(400)
    }
}

export const updateUser = async (request: Request, response: Response) => {
    try {
        const { id } = request.params
        const { name, email, password, role } = request.body

        const findUser = await prisma.user.findFirst({ where: {id: Number(id) } })
        if (!findUser)
            return response.status(200).json({ status: false, message: `User tidak ditemukan`})
    } catch (error) {
        return response
        .json({
            status: false,
            message: `Ada error mengupdate. ${error}`,
        }).status(400)
    }
}

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const findUser = await prisma.user.findFirst({where: { id: Number(id) }})
        if (!findUser) {
            return res.status(404).json({
                status: false,
                message: "User tidak ditemukan"
            })
        }

        await prisma.user.delete({
            where: { id: Number(id) }
        })

        return res.json({
            status: true,
            message: "User has deleted"
        }).status(200)
    } catch (error ){
        return res
        .json({
            status: false,
            message: `Tidak dapat menghapus user ${error}`
        }).status(400)
    }  
}

// auth ada 2 = authentication & authorization
// authentication untuk login
// authorization untuk izin hak akses
export const aunthentication = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const findUser = await prisma.user.findFirst({
      where: { email, password: md5(password) },
    });

    if (!findUser)
      return res.status(200).json({
        status: false,
        logged: false,
        message: `Email or password is invalid`,
      });

    let data = {
      id: findUser.id,
      name: findUser.name,
      email: findUser.email,
      role: findUser.role,
    };

    //menyiapkan data yang akan dibuat jadi token
    //stringify untuk menjadikan objek menjadi string
    let payload = JSON.stringify(data);

    let token = sign(payload, SECRET || "token");
    //sign utk generate token

    return res
      .status(200)
      .json({ status: true, logged: true, data: data, message: `login sukses`, token });
  } catch (error) {
    return res
      .json({
        status: false,
        message: `Error ${error}`,
      })
      .status(400);
  }
};

// ========== UPDATE OWNER PROFILE ==========

export const updateOwnerProfile = async (request: Request, response: Response) => {
  try {
    const user = (request as any).user;
    const { name, phone, address, email } = request.body;

    // Cek apakah user ada
    const findUser = await prisma.user.findFirst({ 
      where: { id: Number(user.id) } 
    });

    if (!findUser)
      return response.status(404).json({ 
        status: false, 
        message: `User tidak ditemukan` 
      });

    // Update profile
    const updateProfile = await prisma.user.update({
      where: { id: Number(user.id) },
      data: { name, phone, email }
    });

    return response.json({
      status: true,
      data: updateProfile,
      message: `Profile berhasil diupdate!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error mengupdate. ${error}`
    }).status(400);
  }
};

export const getOwnerProfile = async (request: Request, response: Response) => {
  try {
    const user = (request as any).user;

    const findUser = await prisma.user.findFirst({
      where: { id: Number(user.id) },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    if (!findUser)
      return response.status(404).json({
        status: false,
        message: "User tidak ditemukan"
      });

    return response.json({
      status: true,
      data: findUser,
      message: `Profile ditemukan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`
    }).status(400);
  }
};