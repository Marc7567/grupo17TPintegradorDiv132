// logica para trabajar con archivos y rutas de proyecto
import {fileURLToPath} from "url";
import {dirname, join} from "path"

// Logica para obtener el nombre del archivo actual 
const __filename = fileURLToPath(import.meta.url)

// Obtener el directorio del archivo actual
const __dirname = join(dirname(__filename), "../../../") // apuntamos a carpeta root

export { 
    __dirname,
    join
}