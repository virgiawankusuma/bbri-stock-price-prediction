import HomePage from '../pages/home/home-page';
import AboutPage from '../pages/about/about-page';
import PredictPage from '../pages/predict/predict-page';

export const routes = {
  '/': (dataContext) => new HomePage(dataContext),
  '/predict': (dataContext) => new PredictPage(dataContext),
  '/about': (dataContext) => new AboutPage(dataContext),
};
