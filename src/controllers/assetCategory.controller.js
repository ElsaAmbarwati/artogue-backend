import prisma from '../utils/prisma.js';

// Mengambil seluruh daftar kategori aset milik pengguna
export const getCategories = async (req, res) => {
  try {
    const userId = req.user.id;
    const categories = await prisma.assetCategory.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    return res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Gagal mengambil jenis aset.' });
  }
};

// Menambahkan kategori aset baru
export const createCategory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name } = req.body;

    if (!name) return res.status(400).json({ message: 'Nama jenis aset wajib diisi.' });

    const category = await prisma.assetCategory.create({
      data: { userId, name },
    });
    return res.status(201).json(category);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Jenis aset ini sudah ada.' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Gagal menambahkan jenis aset.' });
  }
};

// Menghapus kategori aset berdasarkan ID
export const deleteCategory = async (req, res) => {
  try {
    const userId = req.user.id;
    const categoryId = parseInt(req.params.id);

    await prisma.assetCategory.delete({
      where: {
        id: categoryId,
        userId: userId,
      },
    });
    return res.status(200).json({ message: 'Jenis aset berhasil dihapus.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Gagal menghapus jenis aset.' });
  }
};