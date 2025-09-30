import { render, screen } from '@testing-library/react';
import { TotalsCard } from '@/components/TotalsCard';
import type { Participant } from '@split/shared';
import { expect, test, describe } from 'vitest';

describe('TotalsCard', () => {
  const mockParticipants: Participant[] = [
    {
      id: '1',
      sessionId: 's1',
      displayName: 'Sarah',
      isOwner: false,
      amountOwed: 25.5,
      amountPaid: 25.5,
      status: 'paid',
    },
    {
      id: '2',
      sessionId: 's1',
      displayName: 'John',
      isOwner: true,
      amountOwed: 30.0,
      amountPaid: 0,
      status: 'pending',
    },
  ];

  test('renders participant names and amounts', () => {
    render(<TotalsCard participants={mockParticipants} />);
    
    expect(screen.getByText('Sarah')).toBeInTheDocument();
    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('$25.50')).toBeInTheDocument();
    expect(screen.getByText('$30.00')).toBeInTheDocument();
  });

  test('marks participant as paid when status is paid', () => {
    render(<TotalsCard participants={mockParticipants} />);
    
    expect(screen.getByText('Paid ✓')).toBeInTheDocument();
  });

  test('displays total split amount', () => {
    render(<TotalsCard participants={mockParticipants} />);
    
    expect(screen.getByText('$55.50')).toBeInTheDocument();
  });
});
