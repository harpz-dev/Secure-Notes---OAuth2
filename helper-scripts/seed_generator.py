import bcrypt

#alice
password = b"password123"
salt = b"$2a$10$dXJ3SW6G7P50lGmMkkmwe."
hash_result = bcrypt.hashpw(password, salt)
print(f"Alice's pw hash: {hash_result.decode("utf-8")}")

#bob
password = b"password123"
salt = b"$2a$10$8.UnVuG9HHgffUDAlk8qfO"
hash_result = bcrypt.hashpw(password, salt)
print(f"Bob's pw hash: {hash_result.decode("utf-8")}")