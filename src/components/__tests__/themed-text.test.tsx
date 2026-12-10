import { render, screen } from '@testing-library/react-native';

import { ThemedText } from '@/components/themed-text';

describe('ThemedText', () => {
  it('renderiza o texto recebido', async () => {
    await render(<ThemedText>olá nix</ThemedText>);
    expect(screen.getByText('olá nix')).toBeTruthy();
  });
});
