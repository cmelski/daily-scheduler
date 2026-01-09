from __future__ import annotations
from flask_socketio import SocketIO, emit
import time
from datetime import date, datetime
import datetime
import requests
from pathlib import Path
import psutil
from dotenv import load_dotenv
# import psycopg2
import psycopg
from flask import Flask, abort, render_template, redirect, url_for, flash, request, jsonify, Response
from functools import wraps
from flask import abort
import smtplib
import os
from email.message import EmailMessage
import csv
import sys, shutil, os.path
from flask import send_file
from utilities import db_create as db_create
from utilities.db_common_functions import DB_Common

'''
Make sure the required packages are installed: 
Open the Terminal in PyCharm (bottom left). 

On Windows type:
python -m pip install -r requirements.txt

On MacOS type:
pip3 install -r requirements.txt

This will install the packages from the requirements.txt for this project.
'''

app = Flask(__name__)
# app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')
socketio = SocketIO(app, cors_allowed_origins="*")

db_create.create_db()
db_create.create_table()


@app.route('/')
def home():
    return render_template("index.html")


@app.route("/task/create", methods=["POST"])
def create_task():
    data = request.json
    task_date = data["date"]
    task_name = data["task_name"]

    task_id = DB_Common().create_task(task_date, task_name)

    return jsonify({"task_id": task_id})


@app.route("/tasks")
def get_tasks():
    year = int(request.args["year"])
    month = int(request.args["month"])  # 1–12

    start_date = date(year, month, 1)
    end_date = (
        date(year + 1, 1, 1)
        if month == 12
        else date(year, month + 1, 1)
    )

    db = DB_Common()
    rows = db.retrieve_tasks(start_date, end_date)
    print(rows)

    # Group by date
    result = {}
    for r in rows:
        # key = str(r.datetime.date)
        # result.setdefault(key, []).append({
        #     "task_id": r.task_id,
        #     "task_name": r.task_name
        # })
        key = str(r[1])
        result.setdefault(key, []).append({
            "task_id": r[0],
            "task_name": r[2]
        })

    print(result)
    return jsonify(result)

@app.route("/task/update", methods=["POST"])
def update_task():
    data = request.json
    task_id = data["task_id"]
    task_name = data["task_name"]

    task_id = DB_Common().update_task(task_id, task_name)

    return jsonify({"task_id": task_id})


if __name__ == "__main__":
    # app.run(debug=app.config.get("DEBUG", False), port=5002)
    socketio.run(
        app,
        debug=app.config.get("DEBUG", False),
        port=5002,
        allow_unsafe_werkzeug=True
    )
