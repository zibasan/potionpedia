import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { IngredientDetailPage } from "./pages/IngredientDetailPage";
import { IngredientsPage } from "./pages/IngredientsPage";
import { BrewingTreePage } from "./pages/BrewingTreePage";
import { CommandGeneratorPage } from "./pages/CommandGeneratorPage";
import { PotionDetailPage } from "./pages/PotionDetailPage";
import { PotionsPage } from "./pages/PotionsPage";

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/potions" replace />} />
          <Route path="/potions" element={<PotionsPage />} />
          <Route path="/potions/:id" element={<PotionDetailPage />} />
          <Route path="/ingredients" element={<IngredientsPage />} />
          <Route path="/ingredients/:id" element={<IngredientDetailPage />} />
          <Route path="/tree" element={<BrewingTreePage />} />
          <Route path="/command" element={<CommandGeneratorPage />} />
          <Route path="*" element={<Navigate to="/potions" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
