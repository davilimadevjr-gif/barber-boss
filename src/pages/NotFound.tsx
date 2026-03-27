import { Link } from "react-router-dom";
import { Home } from "lucide-react";

const NotFound = () => (
  <div className="flex min-h-screen items-center justify-center bg-background px-4">
    <div className="text-center space-y-4">
      <h1 className="font-display text-6xl font-bold gold-text">404</h1>
      <p className="text-lg text-muted-foreground">
        Página não encontrada
      </p>
      <p className="text-sm text-muted-foreground max-w-xs mx-auto">
        A página que você está procurando não existe ou foi movida.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg gold-gradient text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
      >
        <Home size={18} />
        Voltar ao início
      </Link>
    </div>
  </div>
);

export default NotFound;
