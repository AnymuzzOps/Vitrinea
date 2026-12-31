import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProvider } from '../state/AppContext';
import { HomePage } from '../pages/HomePage';
import { createInitialState } from '../data/seed';
import { PublishPage, cleanInstagram } from '../pages/PublishPage';
describe('Vitrinea real',()=>{
 it('muestra diez espacios, BCM IA, sin titulares ficticios ni controles horizontales',()=>{
    render(<AppProvider><MemoryRouter><HomePage/></MemoryRouter></AppProvider>);
    const showcase=screen.getByLabelText('Diez espacios de exposición');
    expect(showcase.children).toHaveLength(10);
    expect(within(showcase).getByText('BCM IA')).toBeInTheDocument();
    expect(within(showcase).queryAllByText('Espacio disponible')).toHaveLength(Math.max(0,10-createInitialState().businesses.filter(b=>b.featured).length));
    expect(screen.queryByRole('button',{name:'Campaña siguiente'})).not.toBeInTheDocument();
 });
 it('normaliza perfil Instagram pero no publicaciones, URLs externas ni nombres inválidos',()=>{
    expect(cleanInstagram('https://www.instagram.com/IA.BCM/?utm_source=qr')).toBe('ia.bcm');
    expect(cleanInstagram('@ia.bcm')).toBe('ia.bcm');
    expect(cleanInstagram('https://instagram.com/p/xyz/')).toBeNull();
    expect(cleanInstagram('https://example.com/ia.bcm')).toBeNull();
 });
 it('prepara una solicitud real en GitHub sin crear un negocio local',()=>{
    render(<AppProvider><MemoryRouter><PublishPage/></MemoryRouter></AppProvider>);
    fireEvent.change(screen.getByPlaceholderText('@mi.emprendimiento o enlace del perfil'),{target:{value:'@marca.real'}});
    fireEvent.change(screen.getByPlaceholderText('El nombre que ven tus clientes'),{target:{value:'Marca real'}});
    fireEvent.change(screen.getByPlaceholderText('Por ejemplo, diseño web para emprendimientos'),{target:{value:'Tienda online'}});
    fireEvent.change(screen.getByPlaceholderText('Cuenta qué ofreces, cómo trabajas y para quién.'),{target:{value:'Productos para tu casa y tu negocio.'}});
    fireEvent.click(screen.getByLabelText(/Autorizo la publicación/));
    fireEvent.click(screen.getByRole('button',{name:'Preparar solicitud'}));
    const link=screen.getByRole('link',{name:/Enviar solicitud en GitHub/});
    const u=new URL(link.getAttribute('href')!);
    expect(u.hostname).toBe('github.com');expect(u.pathname).toBe('/AnymuzzOps/Vitrinea/issues/new');
    expect(u.searchParams.get('body')).toContain('marca.real');
 });
});
