<?php
class Task
{
  private $conn;
  private $table = 'tasks';

  public $id;
  public $user_id;
  public $title;
  public $description;
  public $status;
  public $is_focused;
  public $position;

  public function __construct($db)
  {
    $this->conn = $db;
  }

  public function create()
  {
    $query = "INSERT INTO " . $this->table . "
                SET
                    user_id = :user_id,
                    title = :title,
                    description = :description,
                    status = :status,
                    position = :position";

    $stmt = $this->conn->prepare($query);

    $stmt->bindParam(':user_id', $this->user_id);
    $stmt->bindParam(':title', $this->title);
    $stmt->bindParam(':description', $this->description);
    $stmt->bindParam(':status', $this->status);
    $stmt->bindParam(':position', $this->position);

    if ($stmt->execute()) {
      return $this->conn->lastInsertId();
    }
    return false;
  }

  public function read()
  {
    $query = "SELECT t.*, GROUP_CONCAT(tag.name) as tags
                FROM " . $this->table . " t
                LEFT JOIN task_tags tt ON t.id = tt.task_id
                LEFT JOIN tags tag ON tt.tag_id = tag.id
                WHERE t.user_id = :user_id
                GROUP BY t.id
                ORDER BY t.position";

    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':user_id', $this->user_id);
    $stmt->execute();

    return $stmt;
  }

  public function updatePosition($id, $newPosition)
  {
    $query = "UPDATE " . $this->table . "
                SET position = :position
                WHERE id = :id";

    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':position', $newPosition);
    $stmt->bindParam(':id', $id);

    return $stmt->execute();
  }

  public function toggleFocus($id, $focused)
  {
    $query = "UPDATE " . $this->table . "
                SET is_focused = :focused
                WHERE id = :id";

    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':focused', $focused, PDO::PARAM_BOOL);
    $stmt->bindParam(':id', $id);

    return $stmt->execute();
  }

  public function delete()
  {
    $query = "DELETE FROM " . $this->table . " WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $this->id);
    return $stmt->execute();
  }

  public function verifyOwnership()
  {
    $query = "SELECT id FROM " . $this->table . " 
             WHERE id = :id AND user_id = :user_id";

    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $this->id);
    $stmt->bindParam(':user_id', $this->user_id);
    $stmt->execute();

    return $stmt->rowCount() > 0;
  }

  public function update($data)
  {
    if (empty($data)) {
      return false;
    }

    $updateFields = [];
    $params = [];

    foreach ($data as $key => $value) {
      $updateFields[] = "$key = :$key";
      $params[":$key"] = $value;
    }

    $query = "UPDATE " . $this->table . " 
             SET " . implode(", ", $updateFields) . "
             WHERE id = :id AND user_id = :user_id";

    $stmt = $this->conn->prepare($query);

    $params[":id"] = $this->id;
    $params[":user_id"] = $this->user_id;

    foreach ($params as $key => &$value) {
      if (is_bool($value)) {
        $stmt->bindValue($key, $value, PDO::PARAM_BOOL);
      } else {
        $stmt->bindValue($key, $value);
      }
    }

    try {
      return $stmt->execute();
    } catch (PDOException $e) {
      error_log("Update task error: " . $e->getMessage());
      return false;
    }
  }
}
