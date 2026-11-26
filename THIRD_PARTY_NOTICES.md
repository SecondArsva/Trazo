# Excalidraw

Este proyecto integra @excalidraw/excalidraw 0.18.1, https://github.com/excalidraw/excalidraw.

MIT License

Copyright (c) 2020 Excalidraw

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Trazo amplía el componente compartido de entrada de color de Excalidraw durante la compilación mediante scripts/color-picker-adapter.mjs. Conserva las atribuciones de Excalidraw. El selector visual usa react-colorful 5.8.2 (MIT), https://github.com/omgovich/react-colorful; su aviso se conserva en node_modules/react-colorful/LICENSE y se recopila en licenses/ del portable.

Otras dependencias y sus avisos se encuentran en sus respectivos paquetes en node_modules y en licenses/ del portable. Las fuentes mantienen sus licencias propias, documentadas en third_party/. La fuente heredada Liberation del SDK se sustituye en la aplicación compilada por Trazo Sans, derivada de Liberation Sans 2.1.5 bajo OFL-1.1; no se le aplica la licencia MIT de Trazo. Node.js: https://github.com/nodejs/node/blob/main/LICENSE.
