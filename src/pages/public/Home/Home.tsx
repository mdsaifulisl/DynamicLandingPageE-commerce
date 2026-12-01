import React from "react";
import HeroSection from "../../../components/public/com/HeroSection";
import { Products } from "../../../components/public/com/Products";

export const Home: React.FC = () => {
    // useState<CategoryFilter>("all");

 

  return (
    <div className="min-h-screen bg-surface text-primary">
      {/* HeroSection কানেকশন */}
      <HeroSection />
    
     <Products />



      {/* নিচে আপনার Products Section (#products) থাকবে */}
      
    </div>
  );
};

export default Home;
