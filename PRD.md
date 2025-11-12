# Product Requirements Document: OOP Plugin for Obsidian

## 1. Overview

### 1.1 Product Vision
The OOP (Object-Oriented Programming) Plugin transforms Obsidian into an object-oriented knowledge management system. It treats folders as "classes" and notes within them as "instances" or "objects," enabling users to create structured, templated content hierarchies with visual consistency through icons.

### 1.2 Target Users
- Knowledge workers organizing structured information (projects, people, companies, etc.)
- Developers managing technical documentation with consistent patterns
- Researchers categorizing entities with shared attributes
- Anyone who needs to create multiple similar notes with consistent structure

### 1.3 Core Value Proposition
Instead of manually creating similar notes and remembering their structure, users can define "object types" once and instantly create new instances with:
- Pre-filled templates
- Consistent visual icons
- Automatic organization
- Reduced cognitive overhead

---

## 2. Core Concepts

### 2.1 Terminology
- **Objects Root**: The base folder path where all object types are stored
- **Object Type**: A folder representing a class/category (e.g., "People", "Projects", "Books")
- **Object Instance**: An individual note within an object type folder (e.g., "John Doe.md" in "People")
- **Folder Note**: The main note for an object type, defining its structure and purpose
- **Type Icon**: An icon representing the object type, shown on both the folder and all instances

### 2.2 Folder Structure Example
```
📁 Objects/                    (Objects Root)
  📁 People/                   (Object Type)
    📄 People.md              (Folder Note)
    👤 Icon: user
    📄 Template: people-template.md
    📄 John Doe.md           (Object Instance)
    📄 Jane Smith.md         (Object Instance)

  📁 Projects/                 (Object Type)
    📄 Projects.md            (Folder Note)
    🚀 Icon: rocket
    📄 Template: project-template.md
    📄 Website Redesign.md   (Object Instance)
    📄 Mobile App.md         (Object Instance)
```

---

## 3. Feature Requirements

### 3.1 Configuration & Setup

#### 3.1.1 Objects Root Path
**Priority**: P0 (Must Have)

**Description**: Users must specify the root folder where all object types are stored.

**Requirements**:
- Setting in plugin configuration to specify objects root path
- Support for nested paths (e.g., "Knowledge/Objects")
- Path validation to ensure folder exists
- Default value: "Objects" (created if not exists)
- Change detection: Warn if path contains existing content

**User Stories**:
- As a user, I want to set my objects folder location so I can organize it within my vault structure
- As a user, I want the plugin to create the folder if it doesn't exist so I don't have to do it manually

**Acceptance Criteria**:
- [ ] Settings tab includes objects root path input
- [ ] Path is validated on save
- [ ] Plugin creates folder if it doesn't exist (with user confirmation)
- [ ] Invalid paths show clear error messages

---

### 3.2 Object Type Management

#### 3.2.1 Object Type Creation
**Priority**: P0 (Must Have)

**Description**: Users can create new object types (folders with templates and icons).

**Requirements**:
- Command: "Create New Object Type"
- Modal dialog with fields:
  - Object Type Name (required)
  - Icon selection (icon picker or emoji)
  - Template content or template file selection
  - Folder note option (auto-create or skip)
- Automatic folder creation in objects root
- Automatic folder note creation with same name as folder

**User Stories**:
- As a user, I want to create a new object type quickly so I can start organizing similar content
- As a user, I want to select an icon for my object type so I can visually distinguish it

**Acceptance Criteria**:
- [ ] Command appears in command palette
- [ ] Modal includes all required fields
- [ ] Folder is created with specified name
- [ ] Folder note is created (if selected)
- [ ] Icon is assigned to folder
- [ ] Template is linked to object type

#### 3.2.2 Object Type Configuration Storage
**Priority**: P0 (Must Have)

**Description**: Store object type metadata persistently.

**Requirements**:
- Store configuration for each object type:
  - Folder path
  - Icon (name or emoji)
  - Template path
  - Folder note path
- Configuration stored in plugin data (JSON)
- Auto-detect existing folders in objects root on plugin load
- Support for manual configuration editing

**Technical Specification**:
```typescript
interface ObjectType {
  id: string;              // Unique identifier
  name: string;            // Display name (folder name)
  path: string;            // Full path to folder
  icon: string;            // Icon name or emoji
  templatePath: string;    // Path to template file
  folderNotePath: string;  // Path to folder note
  createdAt: number;       // Timestamp
  updatedAt: number;       // Timestamp
}
```

**Acceptance Criteria**:
- [ ] Configuration persists across Obsidian restarts
- [ ] Existing folders are detected on plugin load
- [ ] Configuration can be exported/imported

---

### 3.3 Icon Management

#### 3.3.1 Folder Icon Assignment
**Priority**: P0 (Must Have)

**Description**: Assign custom icons to object type folders.

**Requirements**:
- Support Lucide icons (Obsidian's icon library)
- Support emoji as icons
- Icon appears next to folder name in file explorer
- Icon persists across sessions
- Icon can be changed after creation

**User Stories**:
- As a user, I want to see custom icons on my object type folders so I can quickly identify them
- As a user, I want to use emojis as icons so I have more visual options

**Acceptance Criteria**:
- [ ] Icons display correctly in file explorer
- [ ] Both Lucide icons and emojis are supported
- [ ] Icons persist after Obsidian restart
- [ ] Icons update immediately when changed

#### 3.3.2 Instance Icon Inheritance
**Priority**: P0 (Must Have)

**Description**: All notes within an object type folder automatically inherit the folder's icon.

**Requirements**:
- Automatically apply folder icon to all child notes
- Icon appears in file explorer, tabs, and search results
- Icon updates when folder icon changes
- Works for newly created and existing notes
- Performance: Handle folders with many files efficiently

**User Stories**:
- As a user, I want all instances to show the same icon as their type so I can see relationships at a glance
- As a user, I want icons to update automatically when I change the object type icon

**Acceptance Criteria**:
- [ ] All notes in object type folder show inherited icon
- [ ] Icons appear in file explorer
- [ ] Icons appear in open tabs
- [ ] Icons appear in quick switcher/search
- [ ] No noticeable performance impact on large folders

#### 3.3.3 Icon Picker UI
**Priority**: P1 (Should Have)

**Description**: Intuitive icon selection interface.

**Requirements**:
- Modal with searchable icon gallery
- Categories: Recent, Popular, All Icons, Emoji
- Search by icon name or keyword
- Preview of selected icon
- Quick access to recently used icons

**Acceptance Criteria**:
- [ ] Icon picker modal is user-friendly
- [ ] Search functionality works accurately
- [ ] Icons are organized in categories
- [ ] Recently used icons are tracked

---

### 3.4 Template System

#### 3.4.1 Template Assignment
**Priority**: P0 (Must Have)

**Description**: Link templates to object types for consistent instance creation.

**Requirements**:
- Each object type has one associated template
- Template can be a path to existing template file
- Template can be inline content
- Template supports Obsidian template variables
- Template can include frontmatter
- Support for Templater plugin syntax (if installed)

**User Stories**:
- As a user, I want to assign a template to an object type so all instances follow the same structure
- As a user, I want to use my existing templates so I don't have to recreate them

**Acceptance Criteria**:
- [ ] Templates can be selected from existing files
- [ ] Templates can be created inline
- [ ] Template path is validated
- [ ] Template changes affect new instances only

#### 3.4.2 Template Variables
**Priority**: P1 (Should Have)

**Description**: Support dynamic variables in templates.

**Requirements**:
- Built-in variables:
  - `{{title}}` - Instance name
  - `{{date}}` - Current date
  - `{{time}}` - Current time
  - `{{type}}` - Object type name
  - `{{type_folder}}` - Object type folder path
- Custom variable prompts during creation
- Integration with Templater plugin variables
- Date format customization

**Example Template**:
```markdown
---
created: {{date}}
type: {{type}}
status: draft
---

# {{title}}

## Overview
[Brief description of {{title}}]

## Details

## Related
- [[{{type_folder}}/]]
```

**Acceptance Criteria**:
- [ ] All built-in variables work correctly
- [ ] Variables are replaced on instance creation
- [ ] Templater integration works (if plugin installed)
- [ ] Date format is customizable

---

### 3.5 Object Instance Creation

#### 3.5.1 Quick Instance Creation Command
**Priority**: P0 (Must Have)

**Description**: Fast command to create new object instances.

**Requirements**:
- Command: "Create New Object"
- Modal shows list of available object types
- Icon displayed next to each type
- Search/filter object types
- Enter instance name
- Instance created from template
- Automatic file placement in correct folder
- Focus on new note after creation

**User Stories**:
- As a user, I want to quickly create new objects from any context so I don't break my flow
- As a user, I want to see which object type I'm creating with visual icons

**Acceptance Criteria**:
- [ ] Command is accessible from command palette
- [ ] Object type selection is intuitive
- [ ] Instance name input is validated
- [ ] File is created in correct location
- [ ] Template is applied correctly
- [ ] New file opens automatically

#### 3.5.2 Type-Specific Creation Commands
**Priority**: P1 (Should Have)

**Description**: Dedicated commands for each object type.

**Requirements**:
- Auto-generate command for each object type
- Command format: "Create New [Type Name]"
- Direct to instance name input (skip type selection)
- Commands update when types are added/removed
- Optional: Assign hotkeys to frequently used types

**User Stories**:
- As a user, I want dedicated commands for my most-used types so I can create them faster
- As a user, I want to assign hotkeys to frequently created object types

**Acceptance Criteria**:
- [ ] Commands auto-generate for each type
- [ ] Commands appear in command palette
- [ ] Commands skip type selection step
- [ ] Commands are removed when types are deleted
- [ ] Hotkey assignment works

#### 3.5.3 Context Menu Integration
**Priority**: P2 (Nice to Have)

**Description**: Right-click context menu for object type folders.

**Requirements**:
- Right-click on object type folder shows "Create New [Type]" option
- Quick access to create instance in specific folder
- Show folder icon in context menu

**Acceptance Criteria**:
- [ ] Context menu appears on right-click
- [ ] Option creates instance in correct folder
- [ ] Icon displays in context menu

---

### 3.6 Folder Note Integration

#### 3.6.1 Automatic Folder Note Creation
**Priority**: P0 (Must Have)

**Description**: Each object type has a folder note describing the type.

**Requirements**:
- Folder note name matches folder name (e.g., "People" folder → "People.md")
- Folder note placed at root of object type folder
- Compatible with existing folder note plugins (Folder Notes, AidenLx's Folder Note)
- Default template for folder notes
- Folder note can act as "class definition" or "index"

**User Stories**:
- As a user, I want a main note for each object type so I can document what the type represents
- As a user, I want my folder notes to work with other folder note plugins

**Acceptance Criteria**:
- [ ] Folder note is created with object type
- [ ] Folder note name matches folder name
- [ ] Works with popular folder note plugins
- [ ] Folder note can be customized

#### 3.6.2 Folder Note Template
**Priority**: P1 (Should Have)

**Description**: Default structure for folder notes.

**Requirements**:
- Default template includes:
  - Type description section
  - Link to template file
  - Count of instances
  - List of recent instances
  - Dataview query for instances (if Dataview installed)

**Example Folder Note Template**:
```markdown
---
type: object-type
icon: {{icon}}
template: {{template_path}}
---

# {{type_name}}

## Description
[Describe what this object type represents]

## Template
Template file: [[{{template_path}}]]

## Instances
Total: {{instance_count}}

```dataview
LIST
FROM "{{folder_path}}"
WHERE file.name != "{{type_name}}"
SORT file.ctime DESC
LIMIT 10
```

## Guidelines
[Usage guidelines for this object type]
```

**Acceptance Criteria**:
- [ ] Default folder note template is provided
- [ ] Template is customizable
- [ ] Dataview integration works (if installed)
- [ ] Instance count is accurate

---

### 3.7 Settings & Configuration

#### 3.7.1 Plugin Settings Tab
**Priority**: P0 (Must Have)

**Description**: Comprehensive settings interface.

**Settings**:
1. **General**
   - Objects root path
   - Auto-create objects folder on startup
   - Enable/disable icon inheritance

2. **Object Types**
   - List of configured object types
   - Edit/delete object types
   - Import/export object types

3. **Templates**
   - Default object instance template
   - Default folder note template
   - Template variable configuration
   - Date format settings

4. **Commands**
   - Enable/disable type-specific commands
   - Command name format customization

5. **UI**
   - Icon display locations (file explorer, tabs, search)
   - Icon size preferences

**Acceptance Criteria**:
- [ ] All settings are accessible
- [ ] Settings persist across restarts
- [ ] Settings validation works
- [ ] Help text explains each setting

#### 3.7.2 Object Type Management UI
**Priority**: P1 (Should Have)

**Description**: Visual interface to manage object types.

**Requirements**:
- List view of all object types with icons
- Inline editing capabilities
- Drag-to-reorder object types
- Duplicate object type feature
- Archive/disable types without deleting

**Acceptance Criteria**:
- [ ] List displays all types correctly
- [ ] Editing updates configuration
- [ ] Reordering affects command palette order
- [ ] Archived types don't show in creation commands

---

## 4. Technical Architecture

### 4.1 Core Components

```typescript
// Main plugin class
class OOPPlugin extends Plugin {
  settings: OOPSettings;
  objectTypeManager: ObjectTypeManager;
  iconManager: IconManager;
  templateManager: TemplateManager;
  commandManager: CommandManager;
}

// Object type management
class ObjectTypeManager {
  getObjectTypes(): ObjectType[];
  createObjectType(config: ObjectTypeConfig): Promise<ObjectType>;
  updateObjectType(id: string, updates: Partial<ObjectType>): Promise<void>;
  deleteObjectType(id: string): Promise<void>;
  scanObjectsFolder(): Promise<ObjectType[]>;
}

// Icon handling
class IconManager {
  setFolderIcon(path: string, icon: string): void;
  setFileIcon(path: string, icon: string): void;
  inheritIconsForFolder(folderPath: string): void;
  getIconForFile(path: string): string | null;
}

// Template processing
class TemplateManager {
  applyTemplate(templatePath: string, variables: Record<string, string>): Promise<string>;
  resolveVariables(content: string, variables: Record<string, string>): string;
  getTemplateForType(typeId: string): string;
}

// Command registration
class CommandManager {
  registerTypeCommands(objectTypes: ObjectType[]): void;
  unregisterTypeCommands(): void;
  createInstanceCommand(objectType: ObjectType): void;
}
```

### 4.2 Data Storage

**Plugin Settings** (`data.json`):
```json
{
  "objectsRootPath": "Objects",
  "objectTypes": [
    {
      "id": "people-uuid",
      "name": "People",
      "path": "Objects/People",
      "icon": "user",
      "templatePath": "Objects/People/template.md",
      "folderNotePath": "Objects/People/People.md",
      "createdAt": 1234567890,
      "updatedAt": 1234567890
    }
  ],
  "defaultInstanceTemplate": "...",
  "defaultFolderNoteTemplate": "...",
  "enableIconInheritance": true,
  "dateFormat": "YYYY-MM-DD"
}
```

### 4.3 Icon Implementation

**Approach**: Use Obsidian's workspace API to modify file icons
- `app.workspace.on('file-menu')` for context menus
- CSS classes for icon display
- FileExplorer monkey-patching (last resort if API insufficient)

### 4.4 Performance Considerations

- **Icon Caching**: Cache icon mappings to avoid recalculation
- **Lazy Loading**: Load object types on demand for large vaults
- **Batch Updates**: Update multiple file icons in single operation
- **Debouncing**: Debounce file creation events to avoid duplicate processing

---

## 5. User Experience

### 5.1 Onboarding Flow

1. **First Launch**:
   - Welcome modal explaining plugin concept
   - Prompt to set objects root path or use default
   - Option to create example object type

2. **Example Object Type**:
   - "Example Project" with:
     - 📋 Icon
     - Basic project template
     - Sample folder note
     - Two example instances

3. **Guided Tutorial**:
   - Step-by-step guide to create first object type
   - Interactive walkthrough of key features

### 5.2 Workflows

#### Workflow 1: Creating a New Object Type
1. Run command "Create New Object Type"
2. Enter type name (e.g., "Books")
3. Select icon from picker (e.g., 📚)
4. Choose template option:
   - Use existing template file
   - Create new template inline
   - Use default template
5. Confirm creation
6. Folder note opens for documentation

#### Workflow 2: Creating Object Instances
1. Run command "Create New Object" (or type-specific command)
2. Select object type from list (if not using type-specific command)
3. Enter instance name (e.g., "The Great Gatsby")
4. Template applied, file created, opens automatically
5. Icon automatically inherited

#### Workflow 3: Managing Existing Folders
1. Open plugin settings
2. Click "Scan for Object Types"
3. Plugin detects folders in objects root
4. For each folder:
   - Assign icon
   - Link or create template
   - Confirm as object type
5. Icons applied to existing files

---

## 6. Dependencies & Integration

### 6.1 Required Dependencies
- Obsidian API (built-in)
- Lucide icons (built-in to Obsidian)

### 6.2 Optional Integrations
- **Templater**: Enhanced template variables
- **Dataview**: Dynamic folder note queries
- **Folder Notes**: Improved folder note UX
- **Icon Folder**: Potential icon system integration
- **Quickadd**: Macro integration for instance creation

### 6.3 Compatibility Considerations
- Test with popular file explorer plugins
- Ensure mobile compatibility (where API allows)
- Support for vault encryption
- Sync considerations (Obsidian Sync, iCloud, etc.)

---

## 7. Success Metrics

### 7.1 Adoption Metrics
- Number of active users
- Number of object types created per user
- Number of instances created per day

### 7.2 Engagement Metrics
- Daily/weekly active users
- Average object types per vault
- Average instances per object type
- Command usage frequency

### 7.3 Quality Metrics
- Bug reports per release
- User satisfaction (ratings/reviews)
- Feature request themes

---

## 8. Release Plan

### Phase 1: MVP (P0 Features)
**Target**: v0.1.0

**Features**:
- [ ] Objects root path configuration
- [ ] Object type creation
- [ ] Folder icon assignment
- [ ] Instance icon inheritance
- [ ] Template assignment and application
- [ ] Quick instance creation command
- [ ] Folder note creation
- [ ] Basic settings tab

**Success Criteria**:
- Can create object types with icons and templates
- Can create instances that inherit icons
- Templates apply correctly

### Phase 2: Enhanced UX (P1 Features)
**Target**: v0.2.0

**Features**:
- [ ] Type-specific creation commands
- [ ] Icon picker UI
- [ ] Template variables
- [ ] Enhanced folder note templates
- [ ] Object type management UI
- [ ] Onboarding flow

**Success Criteria**:
- Improved user experience
- Better template flexibility
- Easier object type management

### Phase 3: Polish & Integration (P2 Features)
**Target**: v0.3.0

**Features**:
- [ ] Context menu integration
- [ ] Dataview integration
- [ ] Templater integration
- [ ] Import/export object types
- [ ] Advanced icon options
- [ ] Performance optimizations

**Success Criteria**:
- Seamless integration with ecosystem
- Fast performance on large vaults
- Community feedback incorporated

---

## 9. Future Enhancements

### 9.1 Potential Features
- **Object Relationships**: Define relationships between object types (e.g., "Projects" contain "Tasks")
- **Inheritance**: Object types can inherit from parent types
- **Property Schemas**: Define required/optional properties for object types
- **Auto-linking**: Automatically link related instances
- **Object Browser**: Visual interface to browse all objects
- **Statistics Dashboard**: Analytics on object usage
- **Bulk Operations**: Batch create, update, or delete instances
- **Version Control**: Track changes to object type definitions
- **Sharing**: Export object type definitions to share with community

### 9.2 Advanced Scenarios
- **Multi-root Support**: Multiple objects root paths
- **Nested Object Types**: Object types within object types
- **Dynamic Templates**: Templates that change based on context
- **AI Integration**: Generate templates based on descriptions
- **Graph Enhancements**: Visualize object relationships in graph view

---

## 10. Open Questions & Decisions Needed

### 10.1 Technical Decisions
1. **Icon Implementation**:
   - Should we use Obsidian's icon API or custom CSS?
   - How to handle icon conflicts with other plugins?

2. **Template Storage**:
   - Store templates inline in settings or as separate files?
   - How to handle template updates affecting existing instances?

3. **Folder Detection**:
   - Auto-detect existing folders as object types?
   - Require manual configuration?

### 10.2 UX Decisions
1. **Icon Inheritance**:
   - Should nested folders also inherit icons?
   - Option to override inherited icons on specific files?

2. **Command Naming**:
   - Format: "Create New [Type]" vs "New [Type]" vs "[Type]: Create New"?
   - Allow user customization?

3. **Template Variables**:
   - What built-in variables are essential?
   - Should we prompt for custom variables during creation?

### 10.3 Scope Decisions
1. Should we support object types outside the objects root?
2. Should we support multiple templates per object type?
3. Should folder notes be mandatory or optional?
4. Should we provide a library of pre-made object types?

---

## 11. Risks & Mitigation

### 11.1 Technical Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Icon API limitations | High | Fallback to CSS approach, alternative icon systems |
| Performance with large vaults | Medium | Implement caching, lazy loading, optimization |
| Conflicts with other plugins | Medium | Test compatibility, provide conflict resolution settings |
| Mobile API differences | Low | Desktop-first, graceful degradation on mobile |

### 11.2 User Experience Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Complexity overwhelming users | Medium | Strong onboarding, clear documentation, examples |
| Learning curve too steep | Medium | Sensible defaults, progressive disclosure of features |
| Too opinionated workflow | Low | Flexible configuration, allow customization |

---

## 12. Documentation Requirements

### 12.1 User Documentation
- [ ] Quick start guide
- [ ] Video tutorial
- [ ] Concept explanation (OOP metaphor)
- [ ] Template syntax reference
- [ ] FAQ section
- [ ] Troubleshooting guide

### 12.2 Developer Documentation
- [ ] Architecture overview
- [ ] API reference
- [ ] Contributing guide
- [ ] Testing strategy
- [ ] Release process

---

## Appendix A: Example Use Cases

### Use Case 1: Project Management
**Object Types**: Projects, Tasks, People, Meetings
- Each project has consistent structure (goals, timeline, stakeholders)
- Tasks linked to projects
- Meeting notes reference projects and people
- All instances easily identifiable by icon

### Use Case 2: Research Notes
**Object Types**: Papers, Concepts, Authors, Experiments
- Papers follow academic structure template
- Concepts have definition, applications, related concepts
- Author profiles with publication lists
- Experiments with methodology, results, analysis

### Use Case 3: Personal CRM
**Object Types**: People, Companies, Interactions
- People notes with contact info, relationship context
- Company profiles with key contacts
- Interaction logs (calls, meetings, emails)
- Visual consistency helps quick navigation

### Use Case 4: Content Creation
**Object Types**: Articles, Videos, Ideas, Resources
- Articles with outline template
- Video scripts with standardized sections
- Idea capture with development stages
- Resource library with categorization

---

## Appendix B: Competitive Analysis

### Similar Plugins/Features
1. **Templater**: Advanced templating but no folder-level organization
2. **QuickAdd**: Macro creation but more complex setup
3. **Folder Notes**: Folder organization but no templating integration
4. **Icon Folder**: Icon management but no template/object concept

### Differentiation
- **Integrated Workflow**: Combines icons, templates, and folder structure
- **Object Paradigm**: Clear mental model (classes and instances)
- **Consistency**: Automatic icon inheritance and template application
- **Simplicity**: Streamlined creation process for repetitive content

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 0.1 | 2025-11-12 | Claude | Initial PRD creation |

