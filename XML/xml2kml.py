import xml.etree.ElementTree as ET


class Kml(object):
    def __init__(self):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')

    def addPlacemark(self, nombre, descripcion, long, lat, alt, modoAltitud, color):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        ET.SubElement(pm, 'description').text = descripcion
        estilo = ET.SubElement(pm, 'Style')
        icono = ET.SubElement(estilo, 'IconStyle')
        ET.SubElement(icono, 'color').text = color
        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud
        ET.SubElement(punto, 'coordinates').text = '{},{},{}'.format(long, lat, alt)

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas, modoAltitud, color, ancho):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellate').text = tesela
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas

    def escribir(self, nombreArchivoKML):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)

    def procesar(self, archivoXML):
        try:
            arbol = ET.parse(archivoXML)
        except IOError:
            print('No se encuentra el archivo', archivoXML)
            exit()
        except ET.ParseError:
            print('Error procesando en el archivo XML =', archivoXML)
            exit()

        raiz = arbol.getroot()
        ns = '{http://www.uniovi.es}'
        ROJO, VERDE, AZUL, AMARILLO = 'ff0000ff', 'ff00ff00', 'ffff0000', 'ff00ffff'

        ciudad_sal = raiz.find(ns + 'ciudad_salida').text
        ciudad_lle = raiz.find(ns + 'ciudad_llegada').text
        dist_total = float(raiz.find(ns + 'longitud').text)
        sal = raiz.find(ns + 'coordenadas_salida')
        lle = raiz.find(ns + 'coordenadas_llegada')

        puntos = [
            (0.0, 'Salida: ' + ciudad_sal, 'Salida', sal.find(ns + 'longitud').text, sal.find(ns + 'latitud').text, ROJO),
            (dist_total, 'Meta: ' + ciudad_lle, 'Meta', lle.find(ns + 'longitud').text, lle.find(ns + 'latitud').text, ROJO)
        ]

        for p in raiz.findall('.//' + ns + 'puerto'):
            puntos.append((float(p.find(ns + 'distancia').text), p.find(ns + 'nombre').text, 'Puerto', p.find(ns + 'longitud').text, p.find(ns + 'latitud').text, VERDE))

        for s in raiz.findall('.//' + ns + 'sprint'):
            puntos.append((float(s.find(ns + 'distancia').text), s.find(ns + 'nombre').text, 'Sprint', s.find(ns + 'longitud').text, s.find(ns + 'latitud').text, AZUL))

        for a in raiz.findall('.//' + ns + 'punto_anonimo'):
            nombre = a.find(ns + 'nombre')
            nom = ''
            if nombre is not None:
                nom = nombre.text
            puntos.append((float(a.find(ns + 'distancia').text), nom, 'Punto anónimo', a.find(ns + 'longitud').text, a.find(ns + 'latitud').text, AMARILLO))

        puntos.sort()
        coordenadas = []
        for dist, nom, desc, lon, lat, color in puntos:
            self.addPlacemark(nom, desc, lon, lat, '0.0', 'relativeToGround', color)
            coordenadas.append('{},{},0.0'.format(lon, lat))

        nombre_etapa = raiz.find(ns + 'nombre').text
        self.addLineString(nombre_etapa, '0', '0', '\n'.join(coordenadas), 'relativeToGround', ROJO, '5')


if __name__ == '__main__':
    kml = Kml()
    kml.procesar('etapaEsquema.xml')
    kml.escribir('etapa.kml')
    print('Creado el archivo: etapa.kml')
