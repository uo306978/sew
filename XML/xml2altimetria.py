# xml2altimetria.py
# -*- coding: utf-8 -*-
import xml.etree.ElementTree as ET


class Svg(object):
    """Genera archivos SVG con rectángulos, círculos, líneas, polilíneas y texto"""

    def __init__(self):
        self.raiz = ET.Element('svg', xmlns="http://www.w3.org/2000/svg", version="2.0", width="1200", height="650")

    def addLine(self, x1, y1, x2, y2, stroke, strokeWith):
        ET.SubElement(self.raiz, 'line', x1=str(x1), y1=str(y1), x2=str(x2), y2=str(y2), stroke=stroke, **{'stroke-width': str(strokeWith)})

    def addPolyline(self, points, stroke, strokeWith, fill):
        ET.SubElement(self.raiz, 'polyline', points=points, stroke=stroke, **{'stroke-width': str(strokeWith)}, fill=fill)

    def addText(self, texto, x, y, fontFamily, fontSize, style):
        ET.SubElement(self.raiz, 'text', x=str(x), y=str(y), **{'font-family': fontFamily, 'font-size': str(fontSize)}, style=style).text = texto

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

        nombre_etapa = raiz.find(f'{ns}nombre').text
        num_etapa = raiz.find(f'{ns}numero').text
        dist_total = float(raiz.find(f'{ns}longitud').text)
        ciudad_sal = raiz.find(f'{ns}ciudad_salida').text
        ciudad_lle = raiz.find(f'{ns}ciudad_llegada').text

        alt_sal = float(raiz.find(f'{ns}coordenadas_salida/{ns}altitud').text)
        alt_lle = float(raiz.find(f'{ns}coordenadas_llegada/{ns}altitud').text)

        # Lista de puntos: (distancia, altitud, etiqueta)
        puntos = [
            (0.0, alt_sal, f'Salida: {ciudad_sal} ({alt_sal:g} m)'),
            (dist_total, alt_lle, f'Meta: {ciudad_lle} ({alt_lle:g} m)')
        ]

        for p in raiz.findall(f'.//{ns}puertos/*'):
            nom = p.find(f'{ns}nombre').text if p.find(f'{ns}nombre') is not None else 'Puerto'
            alt = float(p.find(f'.//{ns}altitud').text)
            puntos.append((float(p.find(f'.//{ns}distancia').text), alt, f'{nom} ({alt:g} m)'))

        for s in raiz.findall(f'.//{ns}sprints/*'):
            nom = s.find(f'{ns}nombre').text if s.find(f'{ns}nombre') is not None else 'Sprint'
            alt = float(s.find(f'.//{ns}altitud').text)
            puntos.append((float(s.find(f'.//{ns}distancia').text), alt, f'{nom} ({alt:g} m)'))

        for a in raiz.findall(f'.//{ns}punto_anonimo'):
            puntos.append((float(a.find(f'{ns}distancia').text), float(a.find(f'{ns}altitud').text), ''))

        puntos.sort(key=lambda x: x[0])

        # Encabezado y límites del gráfico
        self.addText(f'Etapa {num_etapa}: {nombre_etapa} ({dist_total} km)', 100, 50, 'Verdana', 20, 'none')
        izq, der, arr, aba = 100, 1100, 100, 420
        max_alt = max(p[1] for p in puntos) or 1

        # Escala vertical (5 divisiones)
        paso_alt = max(10, int(max_alt // 4))
        for alt in range(0, int(max_alt) + paso_alt, paso_alt):
            y = aba - (alt / (max_alt * 1.1)) * (aba - arr)
            self.addLine(izq, y, der, y, '#dddddd', 1)
            self.addText(f'{alt} m', izq - 55, y + 4, 'Verdana', 12, 'none')

        # Cálculo de coordenadas de la polilínea
        vertices = []
        for dist, alt, etiqueta in puntos:
            x = izq + (dist / dist_total) * (der - izq)
            y = aba - (alt / (max_alt * 1.1)) * (aba - arr)
            vertices.append(f'{x:.1f},{y:.1f}')

            if etiqueta:
                self.addLine(x, y, x, aba, '#bd2026', 1)
                self.addText(etiqueta, x, aba + 30, 'Verdana', 12, 'writing-mode: tb; glyph-orientation-vertical: 0;')

        # Polilínea cerrada con efecto suelo y relleno
        suelo = f'{izq},{aba} ' + ' '.join(vertices) + f' {der},{aba} {izq},{aba}'
        self.addPolyline(suelo, '#bd2026', 3, '#efc7c7')

        # Ejes principales y escala horizontal (distancia)
        self.addLine(izq, arr, izq, aba, 'black', 2)
        self.addLine(izq, aba, der, aba, 'black', 2)
        for i in range(6):
            dist_marca = round((dist_total / 5) * i, 1)
            x = izq + (i / 5) * (der - izq)
            self.addLine(x, aba, x, aba + 6, 'black', 1)
            self.addText(f'{dist_marca:g} km', x - 15, aba + 20, 'Verdana', 11, 'none')

    @classmethod
    def main(cls):
        svg = cls()
        svg.procesar('etapaEsquema.xml')
        svg.escribir('altimetria.svg')
        print('Creado el archivo: altimetria.svg')


if __name__ == '__main__':
    Svg.main()