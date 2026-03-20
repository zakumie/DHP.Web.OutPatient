import { render, screen } from '@testing-library/react';
import { ErrorAlert } from './ErrorAlert';
import { getNestedErrorMessages } from '../../utils/getNestedErrorMessages/getNestedErrorMessages';

describe('ErrorAlert', () => {
    it('displays the nested error message', () => {
        const nestedError = new Error('Nested error message');
        const error = new Error('Test error message', { cause: nestedError });
        const nestedErrorMessage = getNestedErrorMessages(error);

        render(<ErrorAlert error={error} />);

        expect(screen.getByText(nestedErrorMessage)).toBeInTheDocument();
    });
});