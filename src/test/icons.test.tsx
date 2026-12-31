import { render, screen, within, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../config/categories';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { BusinessCard } from '../components/ui/BusinessCard';
import { Heart, Beauty, NewTag } from '../components/ui/VitrineaIcons';
import { AppProvider } from '../state/AppContext';
import { createInitialState } from '../data/seed';
import App from '../App';

describe('iconografía propia de Vitrinea', () => {
  it('hereda tamaño, color, accesibilidad y personalización SVG', () => {
    const { container, rerender } = render(<Heart size={18} className="favorite" strokeWidth={2.2} fill="currentColor" aria-hidden="true"/>);
    const svg=container.querySelector('svg')!;
    expect(svg).toHaveAttribute('data-vitrinea-icon','heart');
    expect(svg).toHaveAttribute('width','18');
    expect(svg).toHaveAttribute('height','18');
    expect(svg).toHaveAttribute('stroke','currentColor');
    expect(svg).toHaveAttribute('stroke-width','2.2');
    expect(svg).toHaveClass('favorite');
    expect(svg).toHaveAttribute('fill','currentColor');
    expect(svg).toHaveAttribute('aria-hidden','true');
    rerender(<Heart aria-label="Favorito"/>);
    expect(screen.getByRole('img',{name:'Favorito'})).not.toHaveAttribute('aria-hidden','true');
  });

  it('asigna un pictograma distinto a cada rubro y sustituye las chispitas por objetos concretos', () => {
    const {container}=render(<div>{CATEGORIES.map(c=><CategoryIcon key={c.id} categoryId={c.id}/>)}</div>);
    const names=[...container.querySelectorAll('svg')].map(svg=>svg.getAttribute('data-vitrinea-icon'));
    expect(names.length).toBe(CATEGORIES.length);
    expect(new Set(names).size).toBe(CATEGORIES.length);
    expect(names).toContain('beauty');
    expect(names).not.toContain('sparkles');
    const specific=render(<div><Beauty/><NewTag/></div>);
    expect(specific.container.querySelector('[data-vitrinea-icon="beauty"]')).toBeInTheDocument();
    expect(specific.container.querySelector('[data-vitrinea-icon="new-tag"]')).toBeInTheDocument();
  });

  it('conserva la insignia Nuevo y el botón de favoritos operativo', () => {
    const state=createInitialState();
    const business={...state.businesses[0],isNew:true};
    const {container}=render(<AppProvider initialState={state}><MemoryRouter><BusinessCard business={business}/></MemoryRouter></AppProvider>);
    expect(screen.getByText('Nuevo')).toBeInTheDocument();
    expect(container.querySelector('[data-vitrinea-icon="new-tag"]')).toBeInTheDocument();
    const save=screen.getByRole('button',{name:'Guardar '+business.name+' en favoritos'});
    expect(save).toHaveAttribute('aria-pressed','false');
    fireEvent.click(save);
    const selected=screen.getByRole('button',{name:'Quitar '+business.name+' de favoritos'});
    expect(selected).toHaveAttribute('aria-pressed','true');
    expect(selected.querySelector('svg')).toHaveAttribute('fill','currentColor');
  });

  it('usa los iconos propios en la ruta de inicio real y en el encabezado', async () => {
    window.location.hash='#/';
    const {container}=render(<AppProvider initialState={createInitialState()}><App/></AppProvider>);
    const nav=await screen.findByRole('navigation',{name:'Navegación principal'});
    expect(within(nav).getByRole('link',{name:'Regiones'})).toHaveAttribute('href','#/?seccion=regiones');
    const mobile=screen.getByRole('navigation',{name:'Navegación móvil'});
    expect(within(mobile).getByRole('link',{name:'Inicio'}).querySelector('svg')).toHaveAttribute('data-vitrinea-icon','home');
    expect(within(mobile).getByRole('link',{name:'Explorar'}).querySelector('svg')).toHaveAttribute('data-vitrinea-icon','compass');
    expect(container.querySelector('[data-vitrinea-icon="map-pin"]')).toBeInTheDocument();
    expect(container.querySelector('[data-vitrinea-icon="arrow-right"]')).toBeInTheDocument();
    expect(container.querySelector('[data-vitrinea-icon="search"]')).toBeInTheDocument();
    expect(container.querySelector('svg.lucide')).not.toBeInTheDocument();
  });
});
