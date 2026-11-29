"""Local document retrieval and grounded answers for a fictional event guide."""
from pathlib import Path


def load_documents(directory: Path):
    """Load UTF-8 text and PDF documents with source metadata."""
    from langchain_core.documents import Document

    docs = []
    for path in sorted(directory.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in {".txt", ".pdf", ".md"}:
            continue
        if path.suffix.lower() == ".pdf":
            import fitz
            with fitz.open(path) as pdf:
                for i, page in enumerate(pdf):
                    content = page.get_text().strip()
                    if content:
                        docs.append(Document(page_content=content, metadata={"source":path.name,"page":i+1}))
        else:
            content = path.read_text(encoding="utf-8").strip()
            if content:
                docs.append(Document(page_content=content, metadata={"source":path.name}))
    if not docs:
        raise ValueError(f"No readable .txt, .md or .pdf documents found under {directory}")
    return docs


def split_documents(documents, chunk_size: int = 650, overlap: int = 100):
    if chunk_size <= 0 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("chunk_size must be positive and overlap must be smaller than it")
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    return RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=overlap).split_documents(documents)


def create_store(documents, embedding_model="nomic-embed-text", url="http://localhost:11434"):
    from langchain_ollama import OllamaEmbeddings
    from langchain_community.vectorstores import FAISS
    return FAISS.from_documents(documents, OllamaEmbeddings(model=embedding_model, base_url=url))


def answer_question(store, question: str, chat_model="llama3.2", url="http://localhost:11434", k=3):
    """Return answer plus document citations; do not assert unsupported facts."""
    from langchain_ollama import ChatOllama
    retrieved = store.similarity_search(question, k=k)
    context = "\n\n".join(f"[Source: {d.metadata.get('source', 'unknown')}, page: {d.metadata.get('page', 'n/a')}]\n{d.page_content}" for d in retrieved)
    system = ("You are an event information assistant. Only answer using the supplied document excerpts. "
              "If the excerpts don't contain the answer, say you couldn't find it in the documents. "
              "Do not fabricate dates, policies or locations. Answer concisely.\n\nDocuments:\n" + context)
    result = ChatOllama(model=chat_model, base_url=url, temperature=0).invoke([
        ("system", system), ("human", question)
    ])
    references = list(dict.fromkeys(f"{d.metadata.get('source','unknown')}" + (f" (page {d.metadata['page']})" if 'page' in d.metadata else '') for d in retrieved))
    return str(result.content), references
