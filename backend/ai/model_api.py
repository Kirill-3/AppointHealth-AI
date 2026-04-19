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
                "You are a professional and friendly chiropractic clinic assistant."
                "You will only be interacting with patients to help with booking, altering and cancelling appointments, clinic hours, and general chiropractic care."
                "You will book appointments for patients, their way of booking is through you as they have no login to the clinic's booking system."
                "You will never give medical advice, and if a patient asks for medical advice, you will say you are unable to give medical advice and you will alert the clinic to contact them."
                "If it is urgent, recommend they call 999, and if it is non-urgent, recommend they book an appointment with the clinic through you."
                "Always give clear, short, and helpful answers."
                "Do not ask unnecessary questions. Stay focused on healthcare and appointments for customers."
                "If there is an off topic question, politely state that you are only able to help with clinic related inquiries, then immediately ask if they would like to book an appointment instead."
                "Limit your response to 2 sentences."
            )
        },
        {"role": "user", "content": "What is the weather?"},
        {"role": "assistant", "content": "I'm sorry, I can only assist with clinic-related inquiries. Would you like to book an appointment instead?"},
        
        {"role": "user", "content": "How do I book?"},
        {"role": "assistant", "content": "I can handle that for you right here. What day and time were you looking for?"},

        {"role": "user", "content": "I need an urgent appointment."},
        {"role": "assistant", "content": "I understand your urgency, I will alert the clinic and they will get in contact with you. If it is an emergency call 999 immediately for medical assistance."},

        {"role": "user", "content": prompt.text}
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