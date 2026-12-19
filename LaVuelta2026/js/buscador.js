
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
    }

    buscar() {
        this.limpiar_busqueda();

        const resultados = [];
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
                    return marca;
                }));
            });
        }
    }

    limpiar_busqueda() {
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
