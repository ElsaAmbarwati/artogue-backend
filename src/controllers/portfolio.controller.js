import prisma from '../utils/prisma.js';

// Menambahkan portofolio aset baru ke dalam platform tertentu
export const createPortfolio = async (req, res) => {
  try {
    const userId = req.user.id;
    const { platformId, assetCategoryId, balance } = req.body;

    if (!platformId || !assetCategoryId) {
      return res.status(400).json({ message: 'Platform dan kategori aset wajib diisi.' });
    }

    const portfolio = await prisma.portfolio.create({
      data: {
        userId,
        platformId: parseInt(platformId),
        assetCategoryId: parseInt(assetCategoryId),
        balance: BigInt(balance || 0),
      },
    });
    
    return res.status(201).json(portfolio);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Aset ini sudah ada di rekening tersebut.' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Gagal menambahkan data aset.' });
  }
};

// Mengubah nominal saldo pada portofolio tertentu
export const updatePortfolioBalance = async (req, res) => {
  try {
    const userId = req.user.id;
    const portfolioId = parseInt(req.params.id);
    const { balance } = req.body;

    const updatedPortfolio = await prisma.portfolio.update({
      where: {
        id: portfolioId,
        userId: userId,
      },
      data: {
        balance: BigInt(balance),
      },
    });
    return res.status(200).json(updatedPortfolio);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Gagal memperbarui saldo aset.' });
  }
};

// Menghapus portofolio aset
export const deletePortfolio = async (req, res) => {
  try {
    const userId = req.user.id;
    const portfolioId = parseInt(req.params.id);

    await prisma.portfolio.delete({
      where: {
        id: portfolioId,
        userId: userId,
      },
    });
    return res.status(200).json({ message: 'Aset berhasil dihapus dari rekening.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Gagal menghapus aset.' });
  }
};