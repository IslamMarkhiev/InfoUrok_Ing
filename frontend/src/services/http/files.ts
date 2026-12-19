import type { FileService } from '../contracts'
import { request } from './client'
import type { MaterialFileDto } from './dto'
import { toMaterialFile } from './mappers'
import { uploadMaterialFiles } from './upload'

/** Файлы материалов через API (разделы 6, 8, 28 второго плана) */
export const httpFileService: FileService = {
  async upload(materialId, files, callbacks) {
    const dtos = await uploadMaterialFiles(materialId, files, callbacks)
    return dtos.map(toMaterialFile)
  },

  async remove(fileId) {
    await request<MaterialFileDto>(`/material-files/${fileId}`, {
      method: 'DELETE',
      fallbackMessage: 'Не удалось удалить файл',
    })
  },
}
