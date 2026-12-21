import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './views/Home.jsx';
import Reservar from './views/Reservar.jsx';
import Giftcard from './views/Giftcard.jsx';
import GiftcardConsultar from './views/GiftcardConsultar.jsx';
import Empresas from './views/Empresas.jsx';
import Admin from './views/Admin.jsx';
import { Privacidad, Derechos, NotFound } from './views/Legal.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="reservar" element={<Reservar />} />
        <Route path="giftcard" element={<Giftcard />} />
        <Route path="giftcard/consultar" element={<GiftcardConsultar />} />
        <Route path="giftcard/:code" element={<GiftcardConsultar />} />
        <Route path="empresas" element={<Empresas />} />
        <Route path="privacidad" element={<Privacidad />} />
        <Route path="derechos" element={<Derechos />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<Admin />} />
    </Routes>
  );
}
