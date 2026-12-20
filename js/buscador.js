
class Buscador {

    constructor() {
        const lupa = document.querySelector("search label img");
        const entrada = document.querySelector("search input");

        lupa.addEventListener("click", this.buscar.bind(this));

        entrada.addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.buscar();
            }
        });

        entrada.addEventListener("keyup", () => {
            if (entrada.value === "") {
                this.limpiar_busqueda();
            }
        });
    }

    buscar() {
        this.limpiar_busqueda();

        const resultados = [];
        const marcas = [];
        const texto = document.querySelector("search input").value;

        if (texto !== "") {
            const regexp = new RegExp(texto, "gi");

            const recorrido = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

            let node = recorrido.nextNode();

            while (node !== null) {
                regexp.lastIndex = 0;

                if (regexp.test(node.textContent)) {
                    resultados.push(node);
                }

                node = recorrido.nextNode();
            }

            resultados.forEach(node => {
                const partes = node.textContent.split(new RegExp(`(${texto})`, 'gi'));

                node.replaceWith(...partes.map((parte, indice) => {
                    if (indice % 2 === 0) return document.createTextNode(parte);

                    const marca = document.createElement('mark');
                    marca.textContent = parte;
                    marca.setAttribute("id", "resultado-busqueda-" + (marcas.length + 1));

                    marcas.push(marca);

                    return marca;
                }));
            });

            const navegacion = document.createElement("p");
            navegacion.setAttribute("id", "resultadosBusqueda");
            navegacion.textContent = "Resultados encontrados: " + marcas.length + ". ";

            marcas.forEach((marca, indice) => {
                const enlace = document.createElement("a");
                enlace.setAttribute("href", "#resultado-busqueda-" + (indice + 1));
                enlace.textContent = "Resultado " + (indice + 1);

                navegacion.appendChild(enlace);
                navegacion.appendChild(document.createTextNode(" "));
            });

            document.querySelector("search").appendChild(navegacion);
        }
    }

    limpiar_busqueda() {
        const navegacion = document.querySelector("#resultadosBusqueda");

        if (navegacion !== null) {
            document.querySelector("search").removeChild(navegacion);
        }

        const elementos = document.querySelectorAll("mark");

        elementos.forEach(elemento => {
            elemento.replaceWith(
                document.createTextNode(elemento.textContent)
            );
        });

        document.querySelector("body").normalize();
    }
}

const buscador = new Buscador();
