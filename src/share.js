import { Linking, Alert } from 'react-native';

// Try to open the WhatsApp app first; fall back to wa.me web link.
export async function openWhatsApp(text, phone) {
  const cleaned = (phone || '').replace(/\D/g, '');
  const native = cleaned
    ? `whatsapp://send?phone=${cleaned}&text=${encodeURIComponent(text)}`
    : `whatsapp://send?text=${encodeURIComponent(text)}`;
  const fallback = cleaned
    ? `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;

  try {
    const can = await Linking.canOpenURL(native);
    await Linking.openURL(can ? native : fallback);
  } catch (e) {
    try {
      await Linking.openURL(fallback);
    } catch (e2) {
      Alert.alert('Could not open WhatsApp', 'Please install WhatsApp to share via this option.');
    }
  }
}

export function buildShareMessage(book, inviteCode) {
  const lines = book.recipes.length
    ? book.recipes.slice(0, 5).map(r => `• ${r.title} (${r.time})`).join('\n')
    : '(no recipes yet — add yours!)';
  const more = book.recipes.length > 5 ? `\n…and ${book.recipes.length - 5} more` : '';
  const codeBlock = inviteCode
    ? `\n\nJoin in the Cook Together app with code:\n*${inviteCode}*`
    : '\n\nJoin me and add your own recipes! 👨‍🍳';
  return `🍳 *${book.name}* — a Cook Together cookbook\n\n${lines}${more}${codeBlock}`;
}
