import prisma from '../utils/prisma.js';

// Mengambil seluruh data portofolio pengguna dan melakukan agregasi untuk dashboard
export const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const portfolios = await prisma.portfolio.findMany({
      where: { userId },
      include: {
        platform: true,
        assetCategory: true,
      },
    });

    let totalNetWorth = 0n;
    const platformTotals = {};
    const categoryTotals = {};

    // Proses agregasi data portofolio
    portfolios.forEach((item) => {
      const balance = BigInt(item.balance);
      totalNetWorth += balance;

      // Kalkulasi total per platform
      const platformName = item.platform.name;
      if (!platformTotals[platformName]) {
        platformTotals[platformName] = 0n;
      }
      platformTotals[platformName] += balance;

      // Kalkulasi total per kategori aset
      const categoryName = item.assetCategory.name;
      if (!categoryTotals[categoryName]) {
        categoryTotals[categoryName] = 0n;
      }
      categoryTotals[categoryName] += balance;
    });

    // Menghitung persentase alokasi aset jika total net worth lebih dari nol
    const isNetWorthZero = totalNetWorth === 0n;
    
    const formatPercentage = (amount) => {
      if (isNetWorthZero) return "0.00";
      return ((Number(amount) / Number(totalNetWorth)) * 100).toFixed(2);
    };

    // Restrukturisasi objek hasil perhitungan untuk response JSON
    const summaryByPlatform = Object.keys(platformTotals).map((name) => ({
      name,
      total: platformTotals[name],
      percentage: formatPercentage(platformTotals[name])
    }));

    const summaryByCategory = Object.keys(categoryTotals).map((name) => ({
      name,
      total: categoryTotals[name],
      percentage: formatPercentage(categoryTotals[name])
    }));

    return res.status(200).json({
      totalNetWorth,
      summaryByPlatform,
      summaryByCategory,
      portfolios, // Data mentah disertakan untuk kebutuhan tabel di frontend
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server saat memproses dashboard.' });
  }
};