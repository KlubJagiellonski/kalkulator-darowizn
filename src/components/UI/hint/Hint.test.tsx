import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Hint from './Hint';

describe("Hint", () => {
    it("should open on click", async () => {
        const setActive = vi.fn();
        const user = userEvent.setup();

        render(<Hint active={false} setActive={setActive} label="Hint" />);

        await user.click(screen.getByLabelText('Hint'));

        expect(setActive).toHaveBeenCalledWith(true);
    });

    it("should close on click when active", async () => {
        const setActive = vi.fn();
        const user = userEvent.setup();

        render(<Hint active={true} setActive={setActive} label="Hint" />);

        await user.click(screen.getByLabelText('Hint'));

        expect(setActive).toHaveBeenCalledWith(false);
    });

    it("should close on Escape key when active", async () => {
        const setActive = vi.fn();
        const user = userEvent.setup();

        render(<Hint active={true} setActive={setActive} label="Hint" />);

        await user.click(screen.getByLabelText('Hint'));
        await user.keyboard('{Escape}');

        expect(setActive).toHaveBeenCalledWith(false);
    });
});