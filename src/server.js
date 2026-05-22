import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import authRoute from './routes/auth.route.js';
import dashboardRoute from './routes/dashboard.route.js';
import platformRoute from './routes/platform.route.js'; // Tambahin ini
import assetCategoryRoute from './routes/assetCategory.route.js'; // Tambahin ini
import portfolioRoute from './routes/portfolio.route.js'; // Tambahin ini

BigInt.prototype.toJSON = function () {
  return this.toString();
};

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoute);
app.use('/dashboard', dashboardRoute);
app.use('/platform', platformRoute); // Tambahin ini
app.use('/asset-category', assetCategoryRoute); // Tambahin ini
app.use('/portfolio', portfolioRoute); // Tambahin ini

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan pada port ${PORT}`);
});