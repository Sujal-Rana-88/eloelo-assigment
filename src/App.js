import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";
import Header from "./components/Header";
import Feed from "./pages/Feed";
import Loader from "./components/Loader";
import ErrorBoundary from "./components/ErrorBoundary";
import { WishlistProvider } from "./context/WishlistContext";
import "./App.css";

const ProductDetail = lazy(() => import("./pages/ProductDetail"));

function App() {
  return (
    <ErrorBoundary
      fallback={
        <div className="page">
          <div className="panel panel--error">
            <p>Something went wrong. Please refresh.</p>
          </div>
        </div>
      }
    >
      <WishlistProvider>
        <BrowserRouter>
          <div className="app-shell">
            <Header />
            <Suspense fallback={<Loader label="Loading view..." />}>
              <Routes>
                <Route path="/" element={<Feed />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>
        </BrowserRouter>
      </WishlistProvider>
    </ErrorBoundary>
  );
}

export default App;
