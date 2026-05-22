import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleLogin = async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ message: 'Token otentikasi tidak ditemukan.' });
  }

  try {
    // Memverifikasi integritas ID Token Google
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { email, name } = ticket.getPayload();

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Menjalankan database transaction untuk memastikan pembuatan entitas default bersifat atomik
      user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: { email, name },
        });

        const defaultPlatforms = [
          { userId: newUser.id, name: 'BCA' },
          { userId: newUser.id, name: 'Bibit' },
          { userId: newUser.id, name: 'Pluang' },
        ];
        await tx.platform.createMany({ data: defaultPlatforms });

        const defaultCategories = [
          { userId: newUser.id, name: 'Cash' },
          { userId: newUser.id, name: 'Crypto' },
          { userId: newUser.id, name: 'Emas' },
          { userId: newUser.id, name: 'Obligasi' },
          { userId: newUser.id, name: 'Reksa Dana' },
          { userId: newUser.id, name: 'Saham ID' },
          { userId: newUser.id, name: 'Saham US' },
        ];
        await tx.assetCategory.createMany({ data: defaultCategories });

        return newUser;
      });
    }

    // Menerbitkan JSON Web Token (JWT) untuk sesi pengguna
    const appToken = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Otentikasi berhasil.',
      token: appToken,
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: 'Proses otentikasi Google gagal.' });
  }
};