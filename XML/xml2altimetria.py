import xml.etree.ElementTree as ET


class Svg(object):
    def __init__(self):
        self.raiz = ET.Element('svg', xmlns="http://www.w3.org/2000/svg", version="2.0", width="1200", height="650")

    def addLine(self, x1, y1, x2, y2, stroke, strokeWidth):
        ET.SubElement(self.raiz, 'line', x1=str(x1), y1=str(y1), x2=str(x2), y2=str(y2), style='stroke:' + stroke + ';stroke-width:' + str(strokeWidth))

    def addPolyline(self, points, stroke, strokeWidth, fill):
        ET.SubElement(self.raiz, 'polyline', points=points, style='fill:' + fill + ';stroke:' + stroke + ';stroke-width:' + str(strokeWidth))

    def addText(self, texto, x, y, fontFamily, fontSize, style):
        ET.SubElement(self.raiz, 'text', x=str(x), y=str(y), style='font-family:' + fontFamily + ';font-size:' + str(fontSize) + 'px;' + style).text = texto

    def escribir(self, nombreArchivoSVG):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoSVG, encoding='utf-8', xml_declaration=True)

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

        nombre_etapa = raiz.find(ns + 'nombre').text
        num_etapa = raiz.find(ns + 'numero').text
        dist_total = float(raiz.find(ns + 'longitud').text)
        ciudad_sal = raiz.find(ns + 'ciudad_salida').text
        ciudad_lle = raiz.find(ns + 'ciudad_llegada').text
        desnivel = raiz.find(ns + 'desnivel').text

        alt_sal = float(raiz.find(ns + 'coordenadas_salida/' + ns + 'altitud').text)
        alt_lle = float(raiz.find(ns + 'coordenadas_llegada/' + ns + 'altitud').text)

        puntos = [
            (0.0, alt_sal, 'Salida: {} ({:g} m)'.format(ciudad_sal, alt_sal)),
            (dist_total, alt_lle, 'Meta: {} ({:g} m)'.format(ciudad_lle, alt_lle))
        ]

        for p in raiz.findall('.//' + ns + 'puerto'):
            nombre = p.find(ns + 'nombre').text
            altitud = float(p.find(ns + 'altitud').text)
            distancia = float(p.find(ns + 'distancia').text)
            puntos.append((distancia, altitud, '{} ({:g} m)'.format(nombre, altitud)))

        for s in raiz.findall('.//' + ns + 'sprint'):
            nombre = s.find(ns + 'nombre').text
            altitud = float(s.find(ns + 'altitud').text)
            distancia = float(s.find(ns + 'distancia').text)
            puntos.append((distancia, altitud, '{} ({:g} m)'.format(nombre, altitud)))

        for a in raiz.findall('.//' + ns + 'punto_anonimo'):
            nombre = a.find(ns + 'nombre')
            altitud = float(a.find(ns + 'altitud').text)
            distancia = float(a.find(ns + 'distancia').text)
            etiqueta = ''
            if nombre is not None:
                etiqueta = '{} ({:g} m)'.format(nombre.text, altitud)
            puntos.append((distancia, altitud, etiqueta))

        puntos.sort()

        self.addText('Etapa {}: {} ({} km)'.format(num_etapa, nombre_etapa, dist_total), 100, 50, 'Verdana', 20, '')
        izq, der, arr, aba = 100, 1100, 100, 420
        min_alt = 0
        max_alt = 0
        for distancia, altitud, etiqueta in puntos:
            if altitud < min_alt:
                min_alt = altitud
            if altitud > max_alt:
                max_alt = altitud

        paso_alt = 10
        while paso_alt * 5 < max_alt - min_alt:
            paso_alt = paso_alt + 10

        limite_inferior = 0
        while limite_inferior > min_alt:
            limite_inferior = limite_inferior - paso_alt

        limite_superior = limite_inferior + paso_alt
        while limite_superior < max_alt:
            limite_superior = limite_superior + paso_alt

        for altitud in range(limite_inferior, limite_superior + paso_alt, paso_alt):
            y = aba - (altitud - limite_inferior) / (limite_superior - limite_inferior) * (aba - arr)
            self.addLine(izq, y, der, y, '#dddddd', 1)
            self.addText(str(altitud) + ' m', izq - 65, y + 4, 'Verdana', 12, '')

        vertices = []
        vertices.append('{},{}'.format(izq, aba))
        for distancia, altitud, etiqueta in puntos:
            x = izq + distancia / dist_total * (der - izq)
            y = aba - (altitud - limite_inferior) / (limite_superior - limite_inferior) * (aba - arr)
            vertices.append('{:.1f},{:.1f}'.format(x, y))

        vertices.append('{},{}'.format(der, aba))
        vertices.append('{},{}'.format(izq, aba))
        self.addPolyline(' '.join(vertices), '#bd2026', 3, '#efc7c7')

        for distancia, altitud, etiqueta in puntos:
            if etiqueta != '':
                x = izq + distancia / dist_total * (der - izq)
                y = aba - (altitud - limite_inferior) / (limite_superior - limite_inferior) * (aba - arr)
                self.addLine(x, y, x, aba, '#bd2026', 1)
                self.addText(etiqueta, x, aba + 35, 'Verdana', 12, 'writing-mode: tb; glyph-orientation-vertical: 0;')

        self.addLine(izq, arr, izq, aba, 'black', 2)
        self.addLine(izq, aba, der, aba, 'black', 2)
        for i in range(6):
            dist_marca = round(dist_total / 5 * i, 2)
            x = izq + i / 5 * (der - izq)
            self.addLine(x, aba, x, aba + 6, 'black', 1)
            self.addText('{:g} km'.format(dist_marca), x - 15, aba + 20, 'Verdana', 11, '')

        self.addText('Desnivel positivo: ' + desnivel + ' m', 450, 620, 'Verdana', 16, '')


if __name__ == '__main__':
    svg = Svg()
    svg.procesar('etapaEsquema.xml')
    svg.escribir('altimetria.svg')
    print('Creado el archivo: altimetria.svg')
