
import { Routes, Route } from 'react-router-dom';

import { MainLayout } from '../layouts/MainLayout';
import { SellerLayout } from '../layouts/SellerLayoout';
import { publicRoutes } from './Public.route';
import { sellerRoutes } from './Seller.route';

export const AppRoutes: React.FC = () => {

    return (
        <Routes>
            <Route path="/" element={<MainLayout />} >
                {publicRoutes}
            </Route>

            <Route path="/seller" element={<SellerLayout />} >
                {sellerRoutes}
            </Route>

        </Routes>
    );

    
}