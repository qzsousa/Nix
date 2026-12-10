import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

/**
 * Pede uma imagem da galeria e copia para a pasta do app, para que ela não
 * suma quando o sistema limpar o cache. Retorna a URI persistente ou null.
 */
export async function pickBoardImage(): Promise<{ uri: string; ratio: number } | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  const ratio = asset.width && asset.height ? asset.height / asset.width : 1.2;
  try {
    const dir = new Directory(Paths.document, 'board');
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const ext = asset.uri.split('.').pop()?.split('?')[0] ?? 'jpg';
    const dest = new File(dir, `${Date.now().toString(36)}.${ext}`);
    new File(asset.uri).copy(dest);
    return { uri: dest.uri, ratio };
  } catch {
    return { uri: asset.uri, ratio };
  }
}
