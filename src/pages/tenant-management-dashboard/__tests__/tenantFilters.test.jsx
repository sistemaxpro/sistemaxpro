import { vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TenantFilters from '../components/TenantFilters';

describe('TenantFilters', () => {
  const baseProps = {
    searchTerm: '',
    onSearchChange: vi.fn(),
    statusFilter: 'all',
    onStatusChange: vi.fn(),
    planFilter: 'all',
    onPlanChange: vi.fn(),
    statusOptions: [
      { value: 'all', label: 'Todos los estados' },
      { value: 'active', label: 'Activos' },
    ],
    planOptions: [
      { value: 'all', label: 'Todos los planes' },
      { value: 'starter', label: 'Starter' },
    ],
    onClearFilters: vi.fn(),
  };

  it('renders search input and filter selects', () => {
    render(<TenantFilters {...baseProps} />);

    expect(
      screen.getByPlaceholderText('Buscar por empresa, RUC o razón social')
    ).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')).toHaveLength(2);
  });

  it('triggers callbacks when filters change', () => {
    render(<TenantFilters {...baseProps} />);

    fireEvent.change(
      screen.getByPlaceholderText('Buscar por empresa, RUC o razón social'),
      { target: { value: 'Acme' } }
    );
    expect(baseProps.onSearchChange).toHaveBeenCalledWith('Acme');

    fireEvent.change(screen.getAllByRole('combobox')[0], {
      target: { value: 'active' },
    });
    expect(baseProps.onStatusChange).toHaveBeenCalledWith('active');

    fireEvent.click(screen.getByText('Limpiar filtros'));
    expect(baseProps.onClearFilters).toHaveBeenCalled();
  });
});
