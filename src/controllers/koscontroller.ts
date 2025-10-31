import { Request, Response } from "express";
import { Gender, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({ errorFormat: "pretty" });

export const getAllKos = async (request: Request, response: Response) => {
  try {
    const { search, gender } = request.query;

    const allKos = await prisma.kos.findMany({
      where: { 
        name: { contains: search?.toString() || "" },
        ...(gender && { gender: gender as Gender })
      },
      include: {
        user: true,
        kosimg: true,
        kosfas: true
      }
    });

    return response.json({
      status: true,
      data: allKos,
      message: `Selamat, kos ditemukan!!`,
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`,
    }).status(400);
  }
};

export const getKosById = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;

    const findKos = await prisma.kos.findFirst({ 
      where: { id: Number(id) },
      include: {
        user: true,
        kosimg: true,
        kosfas: true,
        reviews: {
          include: {
            user: true
          }
        }
      }
    });

    if (!findKos)
      return response.status(404).json({ 
        status: false, 
        message: `Kos tidak ditemukan` 
      });

    return response.json({
      status: true,
      data: findKos,
      message: `Kos ditemukan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`,
    }).status(400);
  }
};

export const createKos = async (request: Request, response: Response) => {
  try {
    console.log("📦 Body:", request.body); // ⭐ Debug
    console.log("👤 User:", (request as any).user); //

    const { name, address, price_per_month, gender } = request.body;
    const userid = (request as any).user.id; // dari JWT token

    const newKos = await prisma.kos.create({
      data: { name, address, price_per_month, gender, userid }
    });

    return response.json({
      status: true,
      data: newKos,
      message: `Kos berhasil ditambahkan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error nih. ${error}`
    }).status(400);
  }
};

export const updateKos = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const { name, address, price_per_month, gender } = request.body;
    const userid = (request as any).user.id;

    const findKos = await prisma.kos.findFirst({ 
      where: { id: Number(id), userid: userid } 
    });

    if (!findKos)
      return response.status(404).json({ 
        status: false, 
        message: `Kos tidak ditemukan atau bukan punya kamu` 
      });

    const updateKos = await prisma.kos.update({
      where: { id: Number(id) },
      data: { name, address, price_per_month, gender }
    });

    return response.json({
      status: true,
      data: updateKos,
      message: `Kos berhasil diupdate!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error mengupdate. ${error}`,
    }).status(400);
  }
};

export const deleteKos = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userid = (req as any).user.id;

    const findKos = await prisma.kos.findFirst({
      where: { id: Number(id), userid: userid }
    });

    if (!findKos) {
      return res.status(404).json({
        status: false,
        message: "Kos tidak ditemukan atau bukan punya kamu"
      });
    }

    await prisma.kos.delete({
      where: { id: Number(id) }
    });

    return res.json({
      status: true,
      message: "Kos has deleted"
    }).status(200);
  } catch (error) {
    return res.json({
      status: false,
      message: `Tidak dapat menghapus kos ${error}`
    }).status(400);
  }
};

export const getMyKos = async (request: Request, response: Response) => {
  try {
    const userid = (request as any).user.id;

    const myKos = await prisma.kos.findMany({
      where: { userid: userid },
      include: {
        kosimg: true,
        kosfas: true,
        booking: true
      }
    });

    return response.json({
      status: true,
      data: myKos,
      message: `Ini kos kamu!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`,
    }).status(400);
  }
};

// ========== FASILITAS CRUD ==========

export const createFasility = async (request: Request, response: Response) => {
  try {
    const { kosid } = request.params;
    const { fasility } = request.body;
    const user = (request as any).user;

    // Cek apakah kos punya owner ini
    const findKos = await prisma.kos.findFirst({
      where: { id: Number(kosid), userid: Number(user.id) }
    });

    if (!findKos)
      return response.status(404).json({
        status: false,
        message: "Kos tidak ditemukan atau bukan punya kamu"
      });

    const newFasility = await prisma.kos_fasilities.create({
      data: {
        kosid: Number(kosid),
        fasility
      }
    });

    return response.json({
      status: true,
      data: newFasility,
      message: `Fasilitas berhasil ditambahkan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error nih. ${error}`
    }).status(400);
  }
};

export const getFasilities = async (request: Request, response: Response) => {
  try {
    const { kosid } = request.params;

    const fasilities = await prisma.kos_fasilities.findMany({
      where: { kosid: Number(kosid) }
    });

    return response.json({
      status: true,
      data: fasilities,
      message: `Fasilitas ditemukan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`
    }).status(400);
  }
};

export const updateFasility = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const { fasility } = request.body;
    const user = (request as any).user;

    // Cek apakah fasilitas ini punya owner
    const findFasility = await prisma.kos_fasilities.findFirst({
      where: { id: Number(id) },
      include: { kos: true }
    });

    if (!findFasility)
      return response.status(404).json({
        status: false,
        message: "Fasilitas tidak ditemukan"
      });

    if (findFasility.kos.userid !== Number(user.id))
      return response.status(403).json({
        status: false,
        message: "Fasilitas ini bukan punya kamu"
      });

    const updateFasility = await prisma.kos_fasilities.update({
      where: { id: Number(id) },
      data: { fasility }
    });

    return response.json({
      status: true,
      data: updateFasility,
      message: `Fasilitas berhasil diupdate!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error mengupdate. ${error}`
    }).status(400);
  }
};

export const deleteFasility = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const findFasility = await prisma.kos_fasilities.findFirst({
      where: { id: Number(id) },
      include: { kos: true }
    });

    if (!findFasility) {
      return res.status(404).json({
        status: false,
        message: "Fasilitas tidak ditemukan"
      });
    }

    if (findFasility.kos.userid !== Number(user.id)) {
      return res.status(403).json({
        status: false,
        message: "Fasilitas ini bukan punya kamu"
      });
    }

    await prisma.kos_fasilities.delete({
      where: { id: Number(id) }
    });

    return res.json({
      status: true,
      message: "Fasilitas has deleted"
    }).status(200);
  } catch (error) {
    return res.json({
      status: false,
      message: `Tidak dapat menghapus fasilitas ${error}`
    }).status(400);
  }
};

// ========== REVIEW ==========

export const getReviews = async (request: Request, response: Response) => {
  try {
    const { kosid } = request.params;

    const reviews = await prisma.reviews.findMany({
      where: { kosid: Number(kosid) },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true }
        }
      }
    });

    return response.json({
      status: true,
      data: reviews,
      message: `Review ditemukan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`
    }).status(400);
  }
};

export const createReview = async (request: Request, response: Response) => {
  try {
    const { kosid } = request.params;
    const { comment } = request.body;
    const user = (request as any).user;

    // Cek apakah kos ada
    const findKos = await prisma.kos.findFirst({
      where: { id: Number(kosid) }
    });

    if (!findKos)
      return response.status(404).json({
        status: false,
        message: "Kos tidak ditemukan"
      });

    const newReview = await prisma.reviews.create({
      data: {
        kosid: Number(kosid),
        userid: Number(user.id),
        comment
      }
    });

    return response.json({
      status: true,
      data: newReview,
      message: `Review berhasil ditambahkan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error nih. ${error}`
    }).status(400);
  }
};

export const replyReview = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const { reply } = request.body;
    const user = (request as any).user;

    // Cek apakah review ada
    const findReview = await prisma.reviews.findFirst({
      where: { id: Number(id) },
      include: { kos: true }
    });

    if (!findReview)
      return response.status(404).json({
        status: false,
        message: "Review tidak ditemukan"
      });

    // Cek apakah review ini untuk kos milik owner
    if (findReview.kos.userid !== Number(user.id))
      return response.status(403).json({
        status: false,
        message: "Ini bukan review untuk kos kamu"
      });

    const updateReview = await prisma.reviews.update({
      where: { id: Number(id) },
      data: { reply }
    });

    return response.json({
      status: true,
      data: updateReview,
      message: `Reply berhasil ditambahkan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error nih. ${error}`
    }).status(400);
  }
};