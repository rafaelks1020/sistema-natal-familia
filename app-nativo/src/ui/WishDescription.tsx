import type { ComponentProps } from 'react';
import { Linking, StyleSheet, Text as NativeText } from 'react-native';
import { theme } from '../theme';
import { splitWishDescription } from '../wishlist-links';
import { Text } from './Text';

export function WishDescription({ text, onLinkError, ...props }: Omit<ComponentProps<typeof Text>, 'children'> & {
  text: string;
  onLinkError: () => void;
}) {
  return <Text {...props}>{splitWishDescription(text).map(({ text: label, href }, index) => href ? (
    <NativeText
      key={index}
      accessibilityRole="link"
      style={styles.link}
      onPress={() => { void Linking.openURL(href).catch(onLinkError); }}
    >
      {label}
    </NativeText>
  ) : label)}</Text>;
}

const styles = StyleSheet.create({
  link: { color: theme.colors.champagne, textDecorationLine: 'underline' },
});
