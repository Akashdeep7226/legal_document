try:
    from langchain.chains import RetrievalQA
    print("Found in langchain.chains")
except ImportError:
    try:
        from langchain.chains.retrieval_qa.base import RetrievalQA
        print("Found in langchain.chains.retrieval_qa.base")
    except ImportError:
        try:
            from langchain_community.chains import RetrievalQA
            print("Found in langchain_community.chains")
        except ImportError:
            print("RetrievalQA NOT FOUND")

import langchain
print(f"Langchain Version: {getattr(langchain, '__version__', 'unknown')}")
