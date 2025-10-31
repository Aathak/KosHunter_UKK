import { Request, Response } from "express";
import { PrismaClient, Status } from "@prisma/client";

const prisma = new PrismaClient({ errorFormat: "pretty" });

// ========== SOCIETY: CREATE BOOKING ==========
export const createBooking = async (request: Request, response: Response) => {
  try {
    const { kosid, startDate, endDate } = request.body;
    const user = (request as any).user;

    // Cek apakah kos ada
    const findKos = await prisma.kos.findFirst({
      where: { id: Number(kosid) }
    });

    if (!findKos)
      return response.status(404).json({
        status: false,
        message: `Kos dengan id ${kosid} tidak ditemukan`
      });

    // Bikin booking baru dengan status Pending
    const newBooking = await prisma.books.create({
      data: {
        kosid: Number(kosid),
        userid: Number(user.id),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: "Pending" // Default status
      }
    });

    return response.json({
      status: true,
      data: newBooking,
      message: `Booking berhasil ditambahkan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `Ada error nih. ${error}`
    }).status(400);
  }
};

// ========== SOCIETY: GET DETAIL BOOKING (UNTUK CETAK NOTA) ==========
export const getBookingById = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;

    const findBooking = await prisma.books.findFirst({
      where: { id: Number(id) },
      include: {
        user: {
          select: { id: true, name: true, phone: true, email: true }
        },
        kos: {
          include: {
            user: {
              select: { id: true, name: true, phone: true, email: true }
            },
            kosfas: true
          }
        }
      }
    });

    if (!findBooking)
      return response.status(404).json({
        status: false,
        message: "Booking tidak ditemukan"
      });

    return response.json({
      status: true,
      data: findBooking,
      message: `Booking ditemukan!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`
    }).status(400);
  }
};

// ========== SOCIETY: GET MY BOOKINGS ==========
export const getMyBookings = async (request: Request, response: Response) => {
  try {
    const user = (request as any).user;

    const myBookings = await prisma.books.findMany({
      where: { userid: Number(user.id) },
      orderBy: { createdAt: "desc" },
      include: {
        kos: {
          include: {
            user: {
              select: { id: true, name: true, phone: true }
            }
          }
        }
      }
    });

    return response.json({
      status: true,
      data: myBookings,
      message: `Ini booking kamu!!`
    }).status(200);
  } catch (error) {
    return response.json({
      status: false,
      message: `ada error nih. ${error}`
    }).status(400);
  }
};

// ========== OWNER: GET ALL BOOKINGS (FILTER BY DATE/MONTH) ==========
export const getAllBookings = async (request: Request, response: Response) => {
  try {
    const user = (request as any).user;
    const { date, month } = request.query;

    // Filter booking untuk kos milik owner ini
    const whereCondition: any = {
      kos: {
        userid: Number(user.id)
      }
    };

    // Filter berdasarkan tanggal (contoh: date=2025-10-15)
    if (date) {
      const selectedDate = new Date(date as string);
      const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
      
      whereCondition.createdAt = {
        gte: startOfDay,
        lte: endOfDay
      };
    }

    // Filter berdasarkan bulan (contoh: month=2025-10)
    if (month) {
      const [year, monthNum] = (month as string).split('-');
      const startDate = new Date(Number(year), Number(monthNum) - 1, 1);
      const endDate = new Date(Number(year), Number(monthNum), 0, 23, 59, 59, 999);
      
      whereCondition.createdAt = {
        gte: startDate,
        lte: endDate
      };
    }

    const allBookings = await prisma.books.findMany({
      where: whereCondition,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, phone: true, email: true }
        },
        kos: true
      }
    });

    return response.status(200).json({
      status: true,
      data: allBookings,
      message: `Booking list has been retrieved`
    });
  } catch (error) {
    return response.status(400).json({
      status: false,
      message: `There was an error: ${error}`
    });
  }
};

// ========== OWNER: UPDATE BOOKING STATUS (ACCEPT/REJECT) ==========
export const updateBookingStatus = async (request: Request, response: Response) => {
  try {
    const { id } = request.params;
    const { status } = request.body;
    const user = (request as any).user;

    // Validasi status harus ada
    if (!status) {
      return response.status(400).json({
        status: false,
        message: "Status is required to update the booking"
      });
    }

    // Cek apakah booking ada
    const findBooking = await prisma.books.findFirst({
      where: { id: Number(id) },
      include: { kos: true }
    });

    if (!findBooking)
      return response.status(404).json({
        status: false,
        message: `Booking dengan id ${id} tidak ditemukan`
      });

    // Cek apakah booking ini untuk kos milik owner
    if (findBooking.kos.userid !== Number(user.id))
      return response.status(403).json({
        status: false,
        message: "Ini bukan booking untuk kos kamu"
      });

    // Update status booking
    const updatedBooking = await prisma.books.update({
      where: { id: Number(id) },
      data: { status: status as Status }
    });

    return response.status(200).json({
      status: true,
      data: updatedBooking,
      message: "Booking status has been updated"
    });
  } catch (error) {
    return response.status(400).json({
      status: false,
      message: `There was an error updating the booking status: ${error}`
    });
  }
};