import { createNumericSettingHandlers } from '../../../utils/numericSettingRoute'
import { SETTING_KEYS } from '../../../utils/settingsStore'

export const { GET, PUT } = createNumericSettingHandlers(
  SETTING_KEYS.jumlahSiswa,
  'jumlah_siswa',
  'jumlah siswa'
)
