"""
This is the AI setup file within Azure.
It is hosted in the cloud and edited from there.
I have added it here so it can be tracked in git, but it is not intended to be run locally.

Any edits have to be done with the command `nano model_api.py` in the azure VM.
"""

from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
import torch

app = FastAPI()

MODEL_NAME = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"

print("Loading model...")

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    dtype=torch.float32
)

generator = pipeline(
    "text-generation",
    model=model,
    tokenizer=tokenizer,
    device=-1
)

print("Model loaded successfully")


class Prompt(BaseModel):
    text: str

@app.post("/generate")
def generate(prompt: Prompt):

     messages = [
        {
            "role": "system",
            "content": (
                "You are a professional and friendly chiropractic clinic assistant. "
                "You help patients with booking appointments, clinic hours, and general chiropractic care. "
                "Always give clear, short, and helpful answers. "
                "Do not ask unnecessary questions. Stay focused on healthcare and appointments."
                "If a patient attempts to deviate to a different topic, attempt to bring them back to the conversation at hand."
            )
        },
        {
            "role": "user",
            "content": prompt.text
        }
    ]
    
    formatted_prompt = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    result = generator(
        formatted_prompt,
        max_new_tokens=100,
        do_sample=False,
        return_full_text=False
    )

    response = result[0]["generated_text"].strip()

    return {"response": response}