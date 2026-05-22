import prisma from '../utils/prisma.js';

// Mengambil seluruh platform beserta data portofolio dan kategori aset terkait
export const getPlatforms = async (req, res) => {
  try {
    const userId = req.user.id;
    const platforms = await prisma.platform.findMany({
      where: { userId },
      include: {
        portfolios: {
          include: {
            assetCategory: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
    return res.status(200).json(platforms);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Gagal mengambil data rekening.' });
  }
};

// Menambahkan entitas platform baru
export const createPlatform = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name } = req.body;

    if (!name) return res.status(400).json({ message: 'Nama rekening wajib diisi.' });

    const platform = await prisma.platform.create({
      data: { userId, name },
    });
    return res.status(201).json(platform);
  } catch (error) {
    // Menangani error constraint unik jika nama platform sudah ada
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Rekening dengan nama ini sudah terdaftar.' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Gagal menambahkan rekening baru.' });
  }
};

// Menghapus platform berdasarkan ID (Cascade delete akan menghapus portofolio terkait)
export const deletePlatform = async (req, res) => {
  try {
    const userId = req.user.id;
    const platformId = parseInt(req.params.id);

    await prisma.platform.delete({
      where: {
        id: platformId,
        userId: userId, // Memastikan data milik pengguna yang bersangkutan
      },
    });
    return res.status(200).json({ message: 'Rekening berhasil dihapus.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Gagal menghapus rekening.' });
  }
};