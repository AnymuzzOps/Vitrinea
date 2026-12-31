import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../state/AppContext';
import { HomePage } from '../pages/HomePage';
import { createInitialState } from '../data/seed';
import { normalizePublicUrl } from '../services/publications';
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
    expect(cleanInstagram('instagram.com/ia.bcm')).toBe('ia.bcm');
    expect(normalizePublicUrl('ia-bcm.pages.dev')).toBe('https://ia-bcm.pages.dev/');
    expect(normalizePublicUrl('javascript:alert(1)')).toBeNull();
    expect(cleanInstagram('https://instagram.com/p/xyz/')).toBeNull();
    expect(cleanInstagram('https://example.com/ia.bcm')).toBeNull();
 });
 it('envía la solicitud directamente y muestra comprobante solo tras respuesta del servidor',async()=>{
    const mock=vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify({id:'receipt-123456',status:'pending'}),{status:201}));
    render(<AppProvider><MemoryRouter><PublishPage/></MemoryRouter></AppProvider>);
    fireEvent.change(screen.getByPlaceholderText('@mi.emprendimiento o enlace del perfil'),{target:{value:'@marca.real'}});
    fireEvent.change(screen.getByPlaceholderText('El nombre que ven tus clientes'),{target:{value:'Marca real'}});
    fireEvent.change(screen.getByPlaceholderText('Por ejemplo, diseño web para emprendimientos'),{target:{value:'Tienda online'}});
    fireEvent.change(screen.getByPlaceholderText('Cuenta qué ofreces, cómo trabajas y para quién.'),{target:{value:'Productos para tu casa y tu negocio.'}});
    fireEvent.change(screen.getByPlaceholderText('mi-negocio.cl'),{target:{value:'ia-bcm.pages.dev'}});
    fireEvent.change(screen.getByLabelText(/¿Realizas entregas o retiros\?/),{target:{value:'physical'}});
    fireEvent.click(screen.getByLabelText(/Despacho a domicilio/));
    fireEvent.change(screen.getByLabelText('Horarios de atención'),{target:{value:'fixed'}});
    fireEvent.change(screen.getByLabelText(/Escribe tu horario/),{target:{value:'Lunes a viernes: 09:00 a 18:00'}});
    fireEvent.click(screen.getByLabelText(/Autorizo la publicación/));
    fireEvent.click(screen.getByRole('button',{name:'Enviar mi postulación'}));
    await waitFor(()=>expect(screen.getByText('¡Postulación recibida!')).toBeInTheDocument());
    await waitFor(()=>expect(screen.getByRole('status')).toHaveFocus());
    expect(mock).toHaveBeenCalledWith(expect.stringContaining('/api/submissions'),expect.objectContaining({method:'POST',body:expect.stringContaining('marca.real')}));
    const body=JSON.parse(String(mock.mock.calls[0][1]?.body));
    expect(body.website).toBe('https://ia-bcm.pages.dev/');expect(body.delivery).toEqual(['domicilio']);expect(body.hours).toEqual(['Lunes a viernes: 09:00 a 18:00']);
    expect(screen.queryByRole('link',{name:/Enviar solicitud en GitHub/})).not.toBeInTheDocument();
    mock.mockRestore();
 });
});
