import {
    act,
    renderHook,
} from '@testing-library/react';
import {
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import {
    type CountryCodeIso3,
    type NrwEvent,
} from '../types';
import { useNrwRequest } from '../utils/restRequest';
import useNrwEvents from './useNrwEvents';

vi.mock('../utils/restRequest', () => ({ useNrwRequest: vi.fn() }));

const floodEvent = { eventId: 9, hazardType: 'floods' } as NrwEvent;
const droughtEvent = { eventId: 11, hazardType: 'drought' } as NrwEvent;

function renderNrwEvents(selectedEventId?: NrwEvent['eventId']) {
    const onSelectedEventIdChange = vi.fn();

    const { result } = renderHook(() => useNrwEvents({
        countries: ['ETH' as CountryCodeIso3],
        selectedEventId,
        onSelectedEventIdChange,
    }));

    return { result, onSelectedEventIdChange };
}

describe('useNrwEvents', () => {
    beforeEach(() => {
        vi.mocked(useNrwRequest).mockReset().mockReturnValue({
            response: [floodEvent, droughtEvent],
            pending: false,
            error: undefined,
        } as unknown as ReturnType<typeof useNrwRequest>);
    });

    test('reports the hazard type of the selected event', () => {
        // Arrange
        const { result, onSelectedEventIdChange } = renderNrwEvents();

        // Act
        act(() => {
            result.current.onEventSelect(9);
        });

        // Assert
        expect(onSelectedEventIdChange.mock.calls).toEqual([[9, 'floods']]);
    });

    test('reports no event and no hazard type when the event is cleared', () => {
        // Arrange
        const { result, onSelectedEventIdChange } = renderNrwEvents();

        // Act
        act(() => {
            result.current.onEventSelect(undefined);
        });

        // Assert
        expect(onSelectedEventIdChange.mock.calls).toEqual([[undefined, undefined]]);
    });

    test('reports no hazard type when the event is unknown', () => {
        // Arrange
        const { result, onSelectedEventIdChange } = renderNrwEvents();

        // Act
        act(() => {
            result.current.onEventSelect(42);
        });

        // Assert
        expect(onSelectedEventIdChange.mock.calls).toEqual([[42, undefined]]);
    });

    describe('eventNotFound', () => {
        test('is true when the selected event is not in the list', () => {
            // Arrange
            const { result } = renderNrwEvents(42);

            // Act & Assert
            expect(result.current.eventNotFound).toBe(true);
        });

        test('is false when no event is selected', () => {
            // Arrange
            const { result } = renderNrwEvents();

            // Act & Assert
            expect(result.current.eventNotFound).toBe(false);
        });

        test('is false when the selected event exists', () => {
            // Arrange
            const { result } = renderNrwEvents(9);

            // Act & Assert
            expect(result.current.eventNotFound).toBe(false);
        });

        test('is false while events are pending', () => {
            // Arrange
            vi.mocked(useNrwRequest).mockReturnValue({
                response: undefined,
                pending: true,
                error: undefined,
            } as unknown as ReturnType<typeof useNrwRequest>);

            const { result } = renderNrwEvents(42);

            // Act & Assert
            expect(result.current.eventNotFound).toBe(false);
        });
    });
});
