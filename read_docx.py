import zipfile
import xml.etree.ElementTree as ET

def read_docx(path):
    try:
        with zipfile.ZipFile(path) as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.fromstring(xml_content)
            namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            texts = tree.findall('.//w:t', namespaces)
            return '\n'.join([t.text for t in texts if t.text])
    except Exception as e:
        return str(e)

if __name__ == "__main__":
    text = read_docx("Mukul_Dhankhar_Resume (5).docx")
    with open("resume.txt", "w", encoding="utf-8") as f:
        f.write(text)
