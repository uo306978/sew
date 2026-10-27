# xml2kml.py
# -*- coding: utf-8 -*-
import xml.etree.ElementTree as ET


class Kml(object):
    """Genera archivo KML con puntos y líneas"""

    def __init__(self):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')

    def addPlacemark(self, nombre, descripcion, long, lat, alt, modoAltitud, color):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        ET.SubElement(pm, 'description').text = descripcion
        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'coordinates').text = '{},{},{}'.format(long, lat, alt)
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud
        estilo = ET.SubElement(pm, 'Style')
        ET.SubElement(ET.SubElement(estilo, 'IconStyle'), 'color').text = color

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas, modoAltitud, color, ancho):
        ET.SubElement(self.doc, 'name').text = nombre
        pm = ET.SubElement(self.doc, 'Placemark')
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellation').text = tesela
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud
        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho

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

        # Colores KML (formato aabbggrr): Rojo, Verde, Azul y Amarillo
        ROJO, VERDE, AZUL, AMARILLO = 'ff0000ff', 'ff00ff00', 'ffff0000', 'ff00ffff'

        ciudad_sal = raiz.find(f'{ns}ciudad_salida').text
        ciudad_lle = raiz.find(f'{ns}ciudad_llegada').text
        dist_total = float(raiz.find(f'{ns}longitud').text)

        sal = raiz.find(f'{ns}coordenadas_salida')
        lle = raiz.find(f'{ns}coordenadas_llegada')

        # Lista de puntos: (distancia, nombre, descripcion, lon, lat, alt, color)
        puntos = [
            (0.0, f'Salida: {ciudad_sal}', 'Salida', sal.find(f'{ns}longitud').text, sal.find(f'{ns}latitud').text, sal.find(f'{ns}altitud').text, ROJO),
            (dist_total, f'Meta: {ciudad_lle}', 'Meta', lle.find(f'{ns}longitud').text, lle.find(f'{ns}latitud').text, lle.find(f'{ns}altitud').text, ROJO)
        ]

        for p in raiz.findall(f'.//{ns}puertos/*'):
            nom = p.find(f'{ns}nombre').text if p.find(f'{ns}nombre') is not None else 'Puerto'
            puntos.append((float(p.find(f'.//{ns}distancia').text), nom, 'Puerto', p.find(f'.//{ns}longitud').text, p.find(f'.//{ns}latitud').text, p.find(f'.//{ns}altitud').text, VERDE))

        for s in raiz.findall(f'.//{ns}sprints/*'):
            nom = s.find(f'{ns}nombre').text if s.find(f'{ns}nombre') is not None else 'Sprint'
            puntos.append((float(s.find(f'.//{ns}distancia').text), nom, 'Sprint', s.find(f'.//{ns}longitud').text, s.find(f'.//{ns}latitud').text, s.find(f'.//{ns}altitud').text, AZUL))

        for a in raiz.findall(f'.//{ns}punto_anonimo'):
            puntos.append((float(a.find(f'{ns}distancia').text), '', 'Punto anónimo', a.find(f'{ns}longitud').text, a.find(f'{ns}latitud').text, a.find(f'{ns}altitud').text, AMARILLO))

        puntos.sort(key=lambda x: x[0])

        coordenadas = []
        for dist, nom, desc, lon, lat, alt, color in puntos:
            self.addPlacemark(nom, desc, lon, lat, alt, 'relativeToGround', color)
            coordenadas.append(f'{lon},{lat},{alt}')

        nombre_etapa = raiz.find(f'{ns}nombre').text
        self.addLineString(nombre_etapa, '1', '1', '\n'.join(coordenadas), 'relativeToGround', '#ff0000ff', '5')

    @classmethod
    def main(cls):
        kml = cls()
        kml.procesar('etapaEsquema.xml')
        kml.escribir('etapa.kml')
        print('Creado el archivo: etapa.kml')


if __name__ == '__main__':
    Kml.main()